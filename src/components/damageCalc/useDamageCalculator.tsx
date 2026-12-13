'use client';

import type { CalculationTables } from '@/types';

import { useTeamManagement } from './useTeamManagement';

import { usePokemonStatFields } from './usePokemonStatFields';

import { calculateCustom, getAllSpecies, getDynamaxOpponents, getLearnset, getMaAllSpecies, getMaLearnset, getMaPokemonData, getMegaOpponents, getMetaOpponents, getPokemonData, getTranslationData, getZOpponents } from '@/app/actions';
import { t, toEnglish } from '@/core/translator';
import { expandAbilityVariants } from '@/lib/opponentVariants';
import { getActiveBox, initializeBoxes, loadUserDefault, saveBoxes, saveUserDefault } from '@/lib/storage';
import { BattleRule, BoxesState, CalculationSettings, EditablePokemonConfig, GlobalFieldState, PokemonStats, StoredOpponent, UserPokemonConfig } from '@/types';
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { extractDefensiveRealStat, extractOffensiveRealStat, RULE_BOX_MAP } from './constants';

/** Coordinates editor state, team persistence and server calculations. */
export function useDamageCalculator(allMoves: string[]) {
    const [selectedConfig, setSelectedConfig] = useState<string>('');
    const [currentConfig, setCurrentConfig] = useState<UserPokemonConfig | null>(null);
    const [baseStats, setBaseStats] = useState<PokemonStats | null>(null);

    // Opponent Edit Mode States
    const [editMode, setEditMode] = useState<'user' | 'manage'>('user');
    const [selectedOpponent, setSelectedOpponent] = useState<string>('');
    const [opponentConfig, setOpponentConfig] = useState<EditablePokemonConfig | null>(null);
    const [opponentBaseStats, setOpponentBaseStats] = useState<PokemonStats | null>(null);
    const [customLabel, setCustomLabel] = useState<string>('');
    const [saveMessage, setSaveMessage] = useState<string | null>(null);
    const [isAddingNew, setIsAddingNew] = useState(false); // true when "新規ポケモン追加" was clicked
    const [targetBoxId, setTargetBoxId] = useState<string>(''); // Box to add opponent to

    // Pokemon Box Management States
    const [boxesState, setBoxesState] = useState<BoxesState | null>(null);
    const [allSpeciesList, setAllSpeciesList] = useState<string[]>([]);
    const [maSpeciesList, setMaSpeciesList] = useState<string[]>([]);
    const [filterText, setFilterText] = useState<string>('');
    const [draggedGroupKey, setDraggedGroupKey] = useState<string | null>(null);
    const [dropTargetGroupKey, setDropTargetGroupKey] = useState<string | null>(null);
    const [calcSettings, setCalcSettings] = useState<CalculationSettings>({ abilityVariantMode: 'default', teraVariantMode: 'default' });
    const [importModalOpen, setImportModalOpen] = useState(false);
    const [createBoxModalOpen, setCreateBoxModalOpen] = useState(false);
    const [renameBoxModalOpen, setRenameBoxModalOpen] = useState(false);
    const [saveToDefault, setSaveToDefault] = useState(true);
    // Two-screen team management: 'list' shows the team picker view, 'detail'
    // shows a single team's pokemon contents (Showdown teambuilder feel).
    const [manageScreen, setManageScreen] = useState<'list' | 'detail'>('list');
    const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
    const [teamSearchText, setTeamSearchText] = useState<string>('');
    const [exportModalOpen, setExportModalOpen] = useState(false);
    const [newBoxName, setNewBoxName] = useState('');
    const [newBoxRule, setNewBoxRule] = useState<BattleRule>('mega');
    const [importText, setImportText] = useState('');
    const [exportText, setExportText] = useState('');

    // Derived values from boxesState
    const activeBox = boxesState ? getActiveBox(boxesState) : null;
    const metaOpponents = activeBox?.opponents || [];
    const excludedIds = activeBox?.excludedIds || [];

    // editingBox: the team that manage-tab operations (delete/edit/import/export
    // pokemon, dedupe rendering, etc.) actually target. In detail screen this is
    // the team the user picked from the list, which may differ from the active
    // team used for damage calculations. Falls back to activeBox elsewhere so
    // legacy code paths keep working.
    const editingBox = (() => {
        if (selectedTeamId) {
            const found = boxesState?.boxes.find(b => b.id === selectedTeamId);
            if (found) return found;
        }
        return activeBox;
    })();
    const editingOpponents = editingBox?.opponents || [];
    const editingExcludedIds = editingBox?.excludedIds || [];

    // Rule-aware Pokemon data lookup. Under M-A (mega rule), pulls stats/abilities/types
    // from the Champions-specific database so Champions-new megas get correct values;
    // falls back to the generic pokedex otherwise (or if the species isn't in the M-A roster).
    const fetchPokemonDataForRule = useCallback(async (species: string) => {
        const activeBoxRule = activeBox?.rule ??
            (Object.entries(RULE_BOX_MAP).find(([, id]) => id === boxesState?.activeBoxId)?.[0] as BattleRule | undefined);
        if (activeBoxRule === 'mega') {
            const res = await getMaPokemonData(species);
            if (res.success) return res;
        }
        return getPokemonData(species);
    }, [activeBox?.rule, boxesState?.activeBoxId]);

    // m-a全種類 (default box) opponents — used as a template when adding new pokemon.
    const defaultBoxOpponents = boxesState?.boxes.find(b => b.id === 'default')?.opponents || [];

    useEffect(() => {
        // Initialize boxes and fetch data on mount
        Promise.all([getMetaOpponents(), getMegaOpponents(), getZOpponents(), getDynamaxOpponents()]).then(([metaRes, megaRes, zRes, dxRes]) => {
            const withIds = (res: { success: boolean; data?: StoredOpponent[] }, prefix: string) =>
                (res.success && res.data) ? res.data.flatMap((m, idx: number) => {
                    const branches = expandAbilityVariants(m);
                    const groupId = `${prefix}group-${idx}`;
                    return branches.map((branch, branchIdx) => ({
                        ...branch,
                        id: branches.length > 1 ? `${prefix}${idx}-${branchIdx}` : `${prefix}${idx}`,
                        groupId,
                        level: m.level || 50,
                        ivs: m.ivs || { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                        ranks: m.ranks || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                    }));
                }) : [];

            // Tera meta gets groupId for variant tracking
            const metas = (metaRes.success && metaRes.data) ? (() => {
                const groupIdMap = new Map<string, string>();
                return metaRes.data.map((m: StoredOpponent, idx: number) => {
                    const groupKey = `${m.species}|${m.ability}|${m.item}`;
                    if (!groupIdMap.has(groupKey)) groupIdMap.set(groupKey, `meta-group-${idx}`);
                    return {
                        ...m,
                        id: `default-meta-${idx}`,
                        groupId: groupIdMap.get(groupKey),
                        extraLabel: m.extraLabel,
                        level: m.level || 50,
                        ivs: m.ivs || { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                        ranks: m.ranks || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                    };
                });
            })() : [];

            const initialState = initializeBoxes(
                metas,
                withIds(megaRes, 'mega-meta-'),
                withIds(zRes, 'z-meta-'),
                withIds(dxRes, 'dynamax-meta-'),
            );
            setBoxesState(initialState);
        });
        getAllSpecies().then(res => {
            if (res.success && res.data) setAllSpeciesList(res.data);
        });
        getMaAllSpecies().then(res => {
            if (res.success && res.data) setMaSpeciesList(res.data);
        });
        // Single translation fetch: pokemon + moves + abilities (avoids duplicate network work)
        getTranslationData().then(async (res) => {
            const { registerTranslations } = await import('@/core/translator');
            // Filter out regional forms from multilang file (they have incorrect translations)
            // t() function handles regional forms dynamically
            const filteredPokemon: Record<string, string> = {};
            for (const [key, value] of Object.entries(res.pokemon)) {
                if (!key.includes('-Alola') && !key.includes('-Galar') && !key.includes('-Hisui') && !key.includes('-Paldea')) {
                    filteredPokemon[key] = value;
                }
            }
            registerTranslations({ ...filteredPokemon, ...res.moves, ...res.abilities });
            setTranslationsReady(true);
        }).catch((e) => {
            console.error('Translation loading failed:', e);
            setTranslationsReady(true); // Still mark ready to unblock UI
        });
    }, []);

    // Auto-save boxes to localStorage whenever they change
    useEffect(() => {
        if (boxesState) {
            saveBoxes(boxesState);
        }
    }, [boxesState]);

    // Auto-save ref — populated after handleUpdateCustomOpponent is defined below.
    const handleUpdateRef = useRef<() => void>(() => { });

    // Keep opponentBaseStats in sync with opponentConfig.species. This is a
    // defensive guard so that no matter HOW opponentConfig is set (edit click,
    // species search, auto-save re-render, etc.), the displayed real-stat values
    // always use the correct species' base stats.
    // Also re-fetches when baseStats are null (e.g. initial fetch failed).
    const opponentBaseStatsMissing = opponentBaseStats === null;
    useEffect(() => {
        const species = opponentConfig?.species;
        if (!species) return;
        fetchPokemonDataForRule(species).then(res => {
            if (res.success && res.data) {
                setOpponentBaseStats(res.data.baseStats);
                if (res.data.abilities) {
                    setOpponentAvailableAbilities(Object.values(res.data.abilities) as string[]);
                }
            }
        });
    }, [opponentConfig?.species, opponentBaseStatsMissing, fetchPokemonDataForRule]);

    // Sync targetBoxId with activeBoxId
    useEffect(() => {
        if (boxesState?.activeBoxId && !targetBoxId) {
            setTargetBoxId(boxesState.activeBoxId);
        }
    }, [boxesState?.activeBoxId, targetBoxId]);

    // Derived Active State
    const activeConfig = editMode === 'user' ? currentConfig : opponentConfig;
    const activeBaseStats = editMode === 'user' ? baseStats : opponentBaseStats;
    const updateActiveConfig = (cfg: UserPokemonConfig | null) => {
        if (editMode === 'user') setCurrentConfig(cfg);
        else setOpponentConfig(cfg);
    };

    const [isPending, startTransition] = useTransition();
    const [results, setResults] = useState<CalculationTables | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'attack' | 'defense' | 'defenseLine' | 'offensiveLine'>('attack');
    const [copyStatus, setCopyStatus] = useState<string>('');
    const [offLineSortOrder, setOffLineSortOrder] = useState<'default' | 'asc' | 'desc'>('default');
    const [defLinePhysSortOrder, setDefLinePhysSortOrder] = useState<'default' | 'asc' | 'desc'>('default');
    const [defLineSpecSortOrder, setDefLineSpecSortOrder] = useState<'default' | 'asc' | 'desc'>('default');
    const [availableMoves, setAvailableMoves] = useState<string[]>(allMoves);
    const [userAvailableAbilities, setUserAvailableAbilities] = useState<string[]>([]);
    const [opponentAvailableAbilities, setOpponentAvailableAbilities] = useState<string[]>([]);
    const [isThinkingMoves, setIsThinkingMoves] = useState(false);
    const [translationsReady, setTranslationsReady] = useState(false);

    // Create new array references when translations load to force AutocompleteInput useEffect re-run.
    // When the active box is an M-A (mega) rule box, restrict autocomplete to the M-A roster.
    const translatedSpeciesList = useMemo(() => {
        if (!translationsReady) return [];
        const activeBoxRule = activeBox?.rule ??
            (Object.entries(RULE_BOX_MAP).find(([, id]) => id === boxesState?.activeBoxId)?.[0] as BattleRule | undefined);
        if (activeBoxRule === 'mega' && maSpeciesList.length > 0) return [...maSpeciesList];
        return [...allSpeciesList];
    }, [allSpeciesList, maSpeciesList, translationsReady, activeBox?.rule, boxesState?.activeBoxId]);
    const translatedMovesList = useMemo(() => translationsReady ? [...availableMoves] : [], [availableMoves, translationsReady]);

    // Derived active abilities based on editMode
    const availableAbilities = editMode === 'user' ? userAvailableAbilities : opponentAvailableAbilities;

    const activeSpecies = activeConfig?.species;

    // Effect: Fetch learnset when species changes. Under M-A (mega rule), pulls from
    // the Champions-specific learnset file (scraped from pokebase.app). Falls back to
    // the generic Showdown learnset for other rules or if the species isn't in the
    // M-A roster.
    useEffect(() => {
        if (!activeSpecies) return;
        const species = activeSpecies;
        const activeBoxRule = activeBox?.rule ??
            (Object.entries(RULE_BOX_MAP).find(([, id]) => id === boxesState?.activeBoxId)?.[0] as BattleRule | undefined);

        setIsThinkingMoves(true);
        startTransition(async () => {
            let learned: string[] = [];
            if (activeBoxRule === 'mega') {
                learned = await getMaLearnset(species);
            }
            if (!learned || learned.length === 0) {
                learned = await getLearnset(species);
            }

            if (learned && learned.length > 0) {
                setAvailableMoves(learned);
            } else {
                setAvailableMoves(allMoves);
            }
            setIsThinkingMoves(false);
        });
    }, [activeSpecies, activeBox?.rule, boxesState?.activeBoxId, allMoves]);

    // Global Field State (v2.4)
    const [globalField, setGlobalField] = useState<GlobalFieldState>({
        weather: 'None',
        terrain: 'None',
        userSide: { isReflect: false, isLightScreen: false, isFriendGuard: false, isHelpingHand: false },
        opponentSide: { isReflect: false, isLightScreen: false, isFriendGuard: false },
        global: { isSwordOfRuin: false, isBeadsOfRuin: false, isTabletsOfRuin: false, isVesselOfRuin: false, isFairyAura: false, isDarkAura: false, isAuraBreak: false, isSpreadDamage: true, faintedTeammates: 0 }
    });

    // Constants
    const TERA_TYPES = [
        'Normal', 'Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Fighting', 'Poison', 'Ground',
        'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy', 'Stellar'
    ];

    const handleLoadUserPokemon = (inputVal: string) => {
        setSelectedConfig(inputVal);

        const engSpecies = toEnglish(inputVal) || inputVal;
        if (!engSpecies) return;

        // Immediately set config from local data (no server round-trip)
        const userSaved = loadUserDefault(engSpecies);
        const template = defaultBoxOpponents.find((o) => o.species === engSpecies);
        const source = userSaved || template;

        if (source) {
            const movesTranslated = (source.moves || []).map((m: string) => t(m));
            while (movesTranslated.length < 4) movesTranslated.push('');
            setCurrentConfig({
                species: source.species || engSpecies,
                item: source.item || '',
                ability: source.ability || '',
                evs: source.evs || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                ranks: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                nature: source.nature || 'Hardy',
                teraType: source.teraType || '',
                moves: movesTranslated,
            });
        }

        // Fetch server data in background (baseStats, abilities, types)
        startTransition(async () => {
            const dataRes = await fetchPokemonDataForRule(engSpecies);
            if (dataRes.success && dataRes.data) {
                setBaseStats(dataRes.data.baseStats);
                if (dataRes.data.abilities) {
                    setUserAvailableAbilities(Object.values(dataRes.data.abilities));
                }

                if (!source) {
                    // No local data: build config from server data
                    const bs = dataRes.data.baseStats;
                    const isPhysical = bs.atk >= bs.spa;
                    setCurrentConfig({
                        species: dataRes.data.species,
                        item: '',
                        ability: dataRes.data.abilities?.['0'] || '',
                        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                        ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                        ranks: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                        nature: isPhysical ? 'Jolly' : 'Timid',
                        teraType: dataRes.data.types[0],
                        moves: ['', '', '', ''],
                    });
                } else {
                    // Fill in missing fields from server data
                    setCurrentConfig(prev => prev ? {
                        ...prev,
                        ability: prev.ability || dataRes.data.abilities?.['0'] || '',
                        teraType: prev.teraType || dataRes.data.types[0],
                    } : prev);
                }
                setError(null);
            }
        });
    };

    /** Reset all opponent-edit related state so stale data doesn't leak
     *  into the next edit or add session. */
    const resetOpponentForm = () => {
        setOpponentConfig(null);
        setOpponentAvailableAbilities([]);
        setOpponentBaseStats(null);
        setSelectedOpponent('');
        setCustomLabel('');

    };

    const handleLoadOpponent = async (rawName: string) => {
        setSelectedOpponent(rawName);

        // Import translator
        const { t, toEnglish } = await import('@/core/translator');
        const name = toEnglish(rawName);

        // When adding a new pokemon, skip meta lookup so the existing entry's
        // id isn't carried over (which would turn the add into an edit).
        if (!isAddingNew) {
            // Check Meta List (In-Memory)
            const meta = metaOpponents.find(m => m.species === name);
            if (meta) {
                const movesTranslated = meta.moves.map(m => t(m));
                while (movesTranslated.length < 4) movesTranslated.push("");

                setOpponentConfig({
                    ...meta,
                    moves: movesTranslated,
                    ivs: meta.ivs || { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                    ranks: meta.ranks || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }
                });

                const basic = await fetchPokemonDataForRule(meta.species);
                if (basic.success && basic.data) {
                    setOpponentBaseStats(basic.data.baseStats);
                    if (basic.data.abilities) {
                        setOpponentAvailableAbilities(Object.values(basic.data.abilities) as string[]);
                    }
                }
                return;
            }
        }

        // New pokemon or species not in meta: use m-a template if available, else pokedex defaults.
        startTransition(async () => {
            const basicData = await fetchPokemonDataForRule(name);
            if (!basicData.success || !basicData.data) return;

            const d = basicData.data;

            // Use m-a default box entry as template if available
            const template = defaultBoxOpponents.find((o) => o.species === name);
            if (template) {
                const movesTranslated = (template.moves || []).map((m: string) => t(m));
                while (movesTranslated.length < 4) movesTranslated.push('');
                setOpponentConfig({
                    species: template.species,
                    item: template.item || '',
                    nature: template.nature || 'Hardy',
                    ability: template.ability || d.abilities?.[0] || '',
                    evs: template.evs || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                    ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                    ranks: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                    moves: movesTranslated,
                    teraType: template.teraType || d.types[0],
                });
            } else {
                setOpponentConfig({
                    species: d.species,
                    item: '',
                    nature: 'Hardy',
                    ability: d.abilities?.[0] || '',
                    evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                    ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                    ranks: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                    moves: ['', '', '', ''],
                    teraType: d.types[0],
                });
            }
            setOpponentBaseStats(d.baseStats);

            if (d.abilities) {
                setOpponentAvailableAbilities(Object.values(d.abilities) as string[]);
            }

            setSaveMessage(null);
        });
    };

    const handleEditOpponent = async (opp: StoredOpponent) => {
        // Resolve all async work BEFORE touching component state. Otherwise the
        // edit form briefly renders with the new species but the previous
        // opponent's baseStats, which makes the displayed real-stat numbers
        // (and the SP-slider feedback) garbage until the fetch resolves.
        const [{ t: tFn }, basic] = await Promise.all([
            import('@/core/translator'),
            fetchPokemonDataForRule(opp.species),
        ]);

        const movesTranslated = opp.moves.map(m => tFn(m));
        while (movesTranslated.length < 4) movesTranslated.push('');

        // Now flush every related piece of state in one batch (React 18+
        // auto-batches state updates inside async event handlers).
        setOpponentConfig({
            ...opp,
            moves: movesTranslated,
            ivs: opp.ivs || { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
            ranks: opp.ranks || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        });
        if (basic.success && basic.data) {
            setOpponentBaseStats(basic.data.baseStats);
            if (basic.data.abilities) {
                setOpponentAvailableAbilities(Object.values(basic.data.abilities) as string[]);
            }
        } else {
            // Fetch failed (species not in any DB) — clear stale base stats so
            // the slider falls back to its placeholder rather than showing the
            // previous opponent's values.
            setOpponentBaseStats(null);
        }
        setCustomLabel(opp.customLabel || opp.extraLabel?.replace(/[()]/g, '') || '');
        // Ensure we're in manage detail mode so the edit form renders inline.
        if (editMode !== 'manage') {
            setEditMode('manage');
        }
        if (manageScreen !== 'detail') {
            setManageScreen('detail');
        }

        setIsAddingNew(false);
    };

    const handleUpdateCustomOpponent = () => {
        if (!opponentConfig || !boxesState || !editingBox) return;
        const targetId = opponentConfig.id;
        if (!targetId) return;

        // Find sibling variants via groupId — every entry added together (manual
        // add, PokePaste import, mega auto-spawn) shares one groupId. This avoids
        // false matches against unrelated copies of the same species elsewhere
        // in the box.
        const target = editingBox.opponents.find(m => m.id === targetId);
        const targetGroupId = target?.groupId;
        const siblingIds = new Set<string>();
        siblingIds.add(targetId);
        if (targetGroupId) {
            editingBox.opponents.forEach(o => {
                if (o.groupId === targetGroupId && o.id) siblingIds.add(o.id);
            });
        }

        // Shared fields to sync. The form displays translated (Japanese) move/ability
        // names for the UI, but the box must store English names so @smogon/calc can
        // find them during damage calculation. Convert back before saving.
        const movesEnglish = opponentConfig.moves.map(m => toEnglish(m) || m);
        const abilityEnglish = toEnglish(opponentConfig.ability) || opponentConfig.ability;
        const speciesEnglish = toEnglish(opponentConfig.species) || opponentConfig.species;
        const itemEnglish = toEnglish(opponentConfig.item) || opponentConfig.item;
        const natureEnglish = toEnglish(opponentConfig.nature) || opponentConfig.nature;

        const sharedFields = {
            species: speciesEnglish,
            item: itemEnglish,
            nature: natureEnglish,
            evs: opponentConfig.evs,
            ivs: opponentConfig.ivs,
            ranks: opponentConfig.ranks,
            moves: movesEnglish,
            teraType: opponentConfig.teraType,
            remarks: opponentConfig.remarks,
            level: opponentConfig.level,
            ability: abilityEnglish,
        };

        // Update opponents in editing box
        const updatedOpponents = editingBox.opponents.map((opp) => {
            if (!siblingIds.has(opp.id ?? '')) return opp;

            if (opp.id === targetId) {
                return {
                    ...opponentConfig,
                    ...sharedFields,
                    id: targetId,
                    customLabel: customLabel.trim() || undefined
                };
            } else {
                // Sibling: sync shared fields, preserve variant-specific
                return {
                    ...sharedFields,
                    id: opp.id,
                    groupId: opp.groupId,
                    extraLabel: opp.extraLabel,
                    forcedField: opp.forcedField,
                    overrides: opp.overrides,
                    boosts: opp.boosts,
                    customLabel: undefined,
                };
            }
        });

        // Check if target exists, if not add it
        if (!editingBox.opponents.find((o) => o.id === targetId)) {
            updatedOpponents.push({
                ...opponentConfig,
                id: targetId,
                customLabel: customLabel.trim() || undefined
            });
        }

        const editingBoxId = editingBox.id;
        setBoxesState({
            ...boxesState,
            boxes: boxesState.boxes.map(box =>
                box.id === editingBoxId
                    ? { ...box, opponents: updatedOpponents }
                    : box
            )
        });

        setSaveMessage('Updated (Synced)!');
        setTimeout(() => setSaveMessage(null), 2000);
    };

    // Wire up auto-save: keep the ref pointing at the latest handler, then
    // the useEffect (defined near the top) fires on opponentConfig changes.
    handleUpdateRef.current = handleUpdateCustomOpponent;
    // Auto-save opponent edits inline: when opponentConfig has an id (= editing
    // an existing pokemon, not adding a new one) and we're in manage detail mode,
    // debounce-save changes to the box so the user doesn't need an "更新" button.
    useEffect(() => {
        if (editMode !== 'manage' || manageScreen !== 'detail') return;
        if (!opponentConfig || !opponentConfig.id) return;
        const timer = setTimeout(() => handleUpdateRef.current(), 300);
        return () => clearTimeout(timer);
    }, [opponentConfig, editMode, manageScreen]);

    const handleAddCustomOpponent = () => {
        if (!opponentConfig || !boxesState || !targetBoxId) return;

        const targetBox = boxesState.boxes.find(b => b.id === targetBoxId);
        if (!targetBox) return;

        // Convert translated display names back to English for storage so
        // @smogon/calc can resolve them during damage calculation.
        const configToSave = {
            ...opponentConfig,
            species: toEnglish(opponentConfig.species) || opponentConfig.species,
            ability: toEnglish(opponentConfig.ability) || opponentConfig.ability,
            item: toEnglish(opponentConfig.item) || opponentConfig.item,
            nature: toEnglish(opponentConfig.nature) || opponentConfig.nature,
            moves: opponentConfig.moves.map(m => toEnglish(m) || m),
        };

        const timestamp = Date.now();
        const groupId = `group-${timestamp}`;
        const branches = expandAbilityVariants(configToSave);
        const newOpponents = branches.map((branch, idx) => ({
            ...configToSave,
            ...branch,
            id: branches.length > 1
                ? `${targetBoxId}-custom-${timestamp}-${idx}`
                : `${targetBoxId}-custom-${timestamp}`,
            groupId,
            customLabel: branches.length > 1
                ? (customLabel.trim() ? `${customLabel.trim()} ` : '') + (branch.extraLabel || '').replace(/[()]/g, '')
                : customLabel.trim() || undefined,
        }));

        if (branches.length > 1) {
            setSaveMessage(`Added Set (${newOpponents.length})!`);
        } else {
            setSaveMessage('Added New!');
        }

        setBoxesState({
            ...boxesState,
            boxes: boxesState.boxes.map(box =>
                box.id === targetBoxId
                    ? { ...box, opponents: [...box.opponents, ...newOpponents] }
                    : box
            )
        });

        // Close the editor form after adding and clear all stale state
        resetOpponentForm();

        setTimeout(() => setSaveMessage(null), 2000);
    };

    // Find all sibling variant IDs using groupId.
    // Pokemon added together share the same groupId, so deletion/exclusion
    // affects the whole group. Looks up siblings inside the box currently
    // being edited (selected team in detail view, otherwise the active box).
    const getVariantGroupIds = (targetId: string): string[] => {
        if (!editingBox) return [targetId];
        const target = editingBox.opponents.find((o) => o.id === targetId);
        if (!target) return [targetId];
        const gid = target.groupId;
        // No groupId (legacy data) → fall back to individual only
        if (!gid) return [targetId];
        return editingBox.opponents
            .filter((o) => o.groupId === gid)
            .flatMap((o) => o.id ? [o.id] : []);
    };

    const handleDeleteOverride = (id: string) => {
        if (!boxesState || !editingBox) return;
        const groupIds = getVariantGroupIds(id);
        const editingBoxId = editingBox.id;
        setBoxesState({
            ...boxesState,
            boxes: boxesState.boxes.map(box =>
                box.id === editingBoxId
                    ? { ...box, opponents: box.opponents.filter((o) => !groupIds.includes(o.id ?? '')) }
                    : box
            )
        });
    };

    // Reorder opponents by moving all items of `fromKey` group to the position of `toKey` group.
    // Group key matches the dedup logic used in the list rendering.
    const getOpponentGroupKey = (o: StoredOpponent): string =>
        o.groupId || `${o.species}|${o.ability}|${o.item}`;

    const handleReorderOpponents = (fromKey: string, toKey: string) => {
        if (!boxesState || !editingBox || fromKey === toKey) return;
        const opps = editingBox.opponents;
        const sourceItems = opps.filter(o => getOpponentGroupKey(o) === fromKey);
        if (sourceItems.length === 0) return;
        const remaining = opps.filter(o => getOpponentGroupKey(o) !== fromKey);
        const targetIdx = remaining.findIndex(o => getOpponentGroupKey(o) === toKey);
        if (targetIdx < 0) return;
        const reordered = [...remaining.slice(0, targetIdx), ...sourceItems, ...remaining.slice(targetIdx)];
        const editingBoxId = editingBox.id;
        setBoxesState({
            ...boxesState,
            boxes: boxesState.boxes.map(box =>
                box.id === editingBoxId
                    ? { ...box, opponents: reordered }
                    : box
            )
        });
    };

    const updateExcludedIds = (updater: (prev: string[]) => string[]) => {
        if (!boxesState || !editingBox) return;
        const newExcludedIds = updater(editingBox.excludedIds);
        const editingBoxId = editingBox.id;
        setBoxesState({
            ...boxesState,
            boxes: boxesState.boxes.map(box =>
                box.id === editingBoxId
                    ? { ...box, excludedIds: newExcludedIds }
                    : box
            )
        });
    };

    const {
        activeRule,
        handleSwitchRule,
        handleCreateBox,
        handleRenameBox,
        handleSelectTeamForDetail,
        handleBackToTeamList,
        handleSetActiveTeam,
        handleRenameTeamInline,
        handleNewTeamQuick,
        handleDeleteTeamFromList,
        getTeamFirstSpecies,
        handleImportPokePaste,
        handleExportBox,
        copyToClipboard,
    } = useTeamManagement({
        boxesState,
        setBoxesState,
        setTargetBoxId,
        activeBox,
        setCalcSettings,
        newBoxName,
        newBoxRule,
        setNewBoxName,
        setNewBoxRule,
        setCreateBoxModalOpen,
        setRenameBoxModalOpen,
        setSelectedTeamId,
        setManageScreen,
        selectedTeamId,
        editingBox,
        importText,
        setImportText,
        setImportModalOpen,
        editingExcludedIds,
        setExportText,
        setExportModalOpen,
    });

    // Sorted line results — sort by 必要実数値 (real stat) instead of 必要SP since
    // the SP column now mixes nature-boosted (↑) and neutral entries which can't
    // be directly compared by SP alone.
    const sortedOffensiveLines = useMemo(() => {
        if (offLineSortOrder === 'default' || !results?.offensiveLine) return results?.offensiveLine || [];
        return [...results.offensiveLine].sort((a, b) => {
            const sA = extractOffensiveRealStat(String(a['必要実数値'] ?? ''));
            const sB = extractOffensiveRealStat(String(b['必要実数値'] ?? ''));
            return offLineSortOrder === 'asc' ? sA - sB : sB - sA;
        });
    }, [results?.offensiveLine, offLineSortOrder]);

    const sortedDefLinePhys = useMemo(() => {
        if (defLinePhysSortOrder === 'default' || !results?.defenseLine?.physical) return results?.defenseLine?.physical || [];
        return [...results.defenseLine.physical].sort((a, b) => {
            const sA = extractDefensiveRealStat(String(a['必要実数値'] ?? ''));
            const sB = extractDefensiveRealStat(String(b['必要実数値'] ?? ''));
            return defLinePhysSortOrder === 'asc' ? sA - sB : sB - sA;
        });
    }, [results?.defenseLine?.physical, defLinePhysSortOrder]);

    const sortedDefLineSpec = useMemo(() => {
        if (defLineSpecSortOrder === 'default' || !results?.defenseLine?.special) return results?.defenseLine?.special || [];
        return [...results.defenseLine.special].sort((a, b) => {
            const sA = extractDefensiveRealStat(String(a['必要実数値'] ?? ''));
            const sB = extractDefensiveRealStat(String(b['必要実数値'] ?? ''));
            return defLineSpecSortOrder === 'asc' ? sA - sB : sB - sA;
        });
    }, [results?.defenseLine?.special, defLineSpecSortOrder]);

    const handleCalculate = () => {
        if (!currentConfig) return;

        // Manual "Pending" Simulation using Transition for UI consistency?
        // Or just let UI update when results come in.
        // We set results to null to show loading?
        setResults(null);

        startTransition(async () => {
            // Reverse translate moves for calculation and ensure all required fields
            const calculationConfig = {
                ...currentConfig,
                moves: currentConfig.moves.map(m => toEnglish(m)),
                level: currentConfig.level || 50,
                ivs: currentConfig.ivs || { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                ranks: currentConfig.ranks || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                teraType: activeRule === 'tera' ? currentConfig.teraType : undefined,
            };

            // 1. Get opponents from active box
            // 2. Filter Excluded
            const activeOpps = metaOpponents.filter((o) => !excludedIds.includes(o.id ?? ''));

            // 3. Process (Translate Moves) and ensure all required fields
            const processedOpponents = activeOpps.map((o) => {
                // Ensure moves is an array
                if (!Array.isArray(o.moves)) {
                    return null; // Skip this opponent
                }

                const ranks = o.ranks || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
                return {
                    ...o,
                    moves: o.moves.map((m) => toEnglish(m || '')),
                    level: o.level || 50,
                    ivs: o.ivs || { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                    ranks: ranks,
                    boosts: ranks,
                    teraType: activeRule === 'tera' ? o.teraType : undefined,
                };
            }).filter(o => o !== null); // Remove null entries

            // Calculate on the server to keep the heavy engine out of the client.
            const res = await calculateCustom(calculationConfig, globalField, processedOpponents, calcSettings);
            if (res.success && res.data) {
                setResults(res.data);
                setError(null);
            } else {
                setError(res.error || 'Calculation failed');
            }

            // Save user Pokemon config to separate localStorage for future reuse
            if (saveToDefault && currentConfig) {
                const engSpecies = toEnglish(currentConfig.species) || currentConfig.species;
                saveUserDefault(engSpecies, {
                    species: engSpecies,
                    ability: toEnglish(currentConfig.ability) || currentConfig.ability,
                    nature: toEnglish(currentConfig.nature) || currentConfig.nature,
                    item: toEnglish(currentConfig.item) || currentConfig.item,
                    evs: { ...currentConfig.evs },
                    moves: currentConfig.moves.filter(m => m).map(m => toEnglish(m) || m),
                    teraType: currentConfig.teraType,
                });
            }
        });
    };

    const { getTotalSPs, renderRankSelect, renderStatSlider } = usePokemonStatFields({
        activeConfig, activeBaseStats, updateActiveConfig,
    });

    return {
        TERA_TYPES,
        activeBox,
        activeConfig,
        activeRule,
        activeTab,
        availableAbilities,
        boxesState,
        calcSettings,
        copyStatus,
        copyToClipboard,
        createBoxModalOpen,
        currentConfig,
        defLinePhysSortOrder,
        defLineSpecSortOrder,
        draggedGroupKey,
        dropTargetGroupKey,
        editMode,
        editingBox,
        editingExcludedIds,
        editingOpponents,
        error,
        exportModalOpen,
        exportText,
        filterText,
        getOpponentGroupKey,
        getTeamFirstSpecies,
        getTotalSPs,
        getVariantGroupIds,
        globalField,
        handleAddCustomOpponent,
        handleBackToTeamList,
        handleCalculate,
        handleCreateBox,
        handleDeleteOverride,
        handleDeleteTeamFromList,
        handleEditOpponent,
        handleExportBox,
        handleImportPokePaste,
        handleLoadOpponent,
        handleLoadUserPokemon,
        handleNewTeamQuick,
        handleRenameBox,
        handleRenameTeamInline,
        handleReorderOpponents,
        handleSelectTeamForDetail,
        handleSetActiveTeam,
        handleSwitchRule,
        importModalOpen,
        importText,
        isPending,
        isThinkingMoves,
        manageScreen,
        newBoxName,
        offLineSortOrder,
        opponentConfig,
        renameBoxModalOpen,
        renderRankSelect,
        renderStatSlider,
        resetOpponentForm,
        results,
        saveMessage,
        saveToDefault,
        selectedConfig,
        selectedOpponent,
        setActiveTab,
        setCalcSettings,
        setCopyStatus,
        setCreateBoxModalOpen,
        setDefLinePhysSortOrder,
        setDefLineSpecSortOrder,
        setDraggedGroupKey,
        setDropTargetGroupKey,
        setEditMode,
        setError,
        setExportModalOpen,
        setFilterText,
        setGlobalField,
        setImportModalOpen,
        setImportText,
        setIsAddingNew,
        setNewBoxName,
        setOffLineSortOrder,
        setOpponentConfig,
        setRenameBoxModalOpen,
        setSaveToDefault,
        setSelectedConfig,
        setSelectedOpponent,

        setTargetBoxId,
        setTeamSearchText,
        sortedDefLinePhys,
        sortedDefLineSpec,
        sortedOffensiveLines,
        teamSearchText,
        translatedMovesList,
        translatedSpeciesList,
        updateActiveConfig,
        updateExcludedIds,
    };
}

export type CalculatorController = ReturnType<typeof useDamageCalculator>;
