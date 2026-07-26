'use client';

import { useState, useTransition, useEffect, useMemo, useRef } from 'react';
import { getAllMoves, calculateCustom, getMetaOpponents, getMegaOpponents, getZOpponents, getDynamaxOpponents, getAllSpecies, getMaAllSpecies, getPokemonData, getMaPokemonData, getTranslationData, getLearnset, getMaLearnset } from '@/app/actions';
import { PokemonStats, UserPokemonConfig, GlobalFieldState, CalculationSettings, VariantFilterMode, BoxesState, PokemonBox, BattleRule } from '@/types';
import { t, tType, translateText, toEnglish } from '@/core/translator';
import { AbilityBranches } from '@/data/ability_branches';
import { initializeBoxes, saveBoxes, getActiveBox, createBox, cloneBox, loadUserDefault, saveUserDefault } from '@/lib/storage';
import { parsePokePaste, parseMultiplePokePaste, formatToPokePaste, formatMultipleToPokePaste } from '@/lib/pokepaste';
import { downloadCsv, copyTsv } from '@/lib/csvExport';
import {
    HEADERS_ATTACK, HEADERS_DEF_PHYS, HEADERS_DEF_SPEC,
    HEADERS_OFF_LINE, HEADERS_DEF_LINE_PHYS, HEADERS_DEF_LINE_SPEC,
    withRemarks, extractOffensiveRealStat, extractDefensiveRealStat,
    REFINED_ITEMS, Z_CRYSTAL_ITEMS,
    M_A_TOOL_ITEMS, M_A_BERRY_ITEMS, M_A_RESIST_BERRY_ITEMS, MEGA_STONE_PLACEHOLDER,
    RULE_BOX_MAP, RULE_LABELS, NATURE_MODIFIERS,
    formatNatureName, getIconUrl, getItemIconUrl, getTypeIconUrl,
} from './damageCalc/constants';
import RowDetailPopup from './damageCalc/RowDetailPopup';
import ResultsTable from './damageCalc/ResultsTable';
import AutocompleteInput from './damageCalc/AutocompleteInput';

interface DamageCalculatorProps {
    allMoves: string[];
}



export default function DamageCalculator({ allMoves }: DamageCalculatorProps) {
    const [selectedConfig, setSelectedConfig] = useState<string>('');
    const [currentConfig, setCurrentConfig] = useState<UserPokemonConfig | null>(null);
    const [baseStats, setBaseStats] = useState<PokemonStats | null>(null);

    // Opponent Edit Mode States
    const [editMode, setEditMode] = useState<'user' | 'manage'>('user');
    const [selectedOpponent, setSelectedOpponent] = useState<string>('');
    const [opponentConfig, setOpponentConfig] = useState<UserPokemonConfig | null>(null);
    const [opponentBaseStats, setOpponentBaseStats] = useState<PokemonStats | null>(null);
    const [customLabel, setCustomLabel] = useState<string>('');
    const [saveMessage, setSaveMessage] = useState<string | null>(null);
    const [isAddingNew, setIsAddingNew] = useState(false); // true when "新規ポケモン追加" was clicked
    const [targetBoxId, setTargetBoxId] = useState<string>(''); // Box to add opponent to
    const [selectedOpponentId, setSelectedOpponentId] = useState<string | null>(null); // Track selected opponent for rank modifications

    // Pokemon Box Management States
    const [boxesState, setBoxesState] = useState<BoxesState | null>(null);
    const [allSpeciesList, setAllSpeciesList] = useState<string[]>([]);
    const [maSpeciesList, setMaSpeciesList] = useState<string[]>([]);
    const [filterText, setFilterText] = useState<string>('');
    const [draggedGroupKey, setDraggedGroupKey] = useState<string | null>(null);
    const [dropTargetGroupKey, setDropTargetGroupKey] = useState<string | null>(null);
    const [calcSettings, setCalcSettings] = useState<CalculationSettings>({ abilityVariantMode: 'default', teraVariantMode: 'default' });
    const [showBoxManager, setShowBoxManager] = useState(false);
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

    // m-a全種類 (default box) opponents — used as a template when adding new pokemon.
    const defaultBoxOpponents = boxesState?.boxes.find(b => b.id === 'default')?.opponents || [];

    useEffect(() => {
        // Initialize boxes and fetch data on mount
        Promise.all([getMetaOpponents(), getMegaOpponents(), getZOpponents(), getDynamaxOpponents()]).then(([metaRes, megaRes, zRes, dxRes]) => {
            const withIds = (res: any, prefix: string) =>
                (res.success && res.data) ? res.data.map((m: any, idx: number) => ({
                    ...m,
                    id: `${prefix}${idx}`,
                    level: m.level || 50,
                    ivs: m.ivs || { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                    ranks: m.ranks || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                })) : [];

            // Tera meta gets groupId for variant tracking
            const metas = (metaRes.success && metaRes.data) ? (() => {
                const groupIdMap = new Map<string, string>();
                return metaRes.data.map((m: any, idx: number) => {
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
    const handleUpdateRef = useRef<() => void>(() => {});

    // Keep opponentBaseStats in sync with opponentConfig.species. This is a
    // defensive guard so that no matter HOW opponentConfig is set (edit click,
    // species search, auto-save re-render, etc.), the displayed real-stat values
    // always use the correct species' base stats.
    // Also re-fetches when baseStats are null (e.g. initial fetch failed).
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [opponentConfig?.species, opponentBaseStats === null]);

    // Sync targetBoxId with activeBoxId
    useEffect(() => {
        if (boxesState?.activeBoxId && !targetBoxId) {
            setTargetBoxId(boxesState.activeBoxId);
        }
    }, [boxesState?.activeBoxId]);

    // Derived Active State
    const activeConfig = editMode === 'user' ? currentConfig : opponentConfig;
    const activeBaseStats = editMode === 'user' ? baseStats : opponentBaseStats;
    const updateActiveConfig = (cfg: UserPokemonConfig | null) => {
        if (editMode === 'user') setCurrentConfig(cfg);
        else setOpponentConfig(cfg);
    };

    const [isPending, startTransition] = useTransition();
    const [results, setResults] = useState<any>(null);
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
    const [evInputs, setEvInputs] = useState<{ [key: string]: string }>({}); // Local state for EV inputs

    // Create new array references when translations load to force AutocompleteInput useEffect re-run.
    // When the active box is an M-A (mega) rule box, restrict autocomplete to the M-A roster.
    const translatedSpeciesList = useMemo(() => {
        const activeBoxRule = activeBox?.rule ??
            (Object.entries(RULE_BOX_MAP).find(([, id]) => id === boxesState?.activeBoxId)?.[0] as BattleRule | undefined);
        if (activeBoxRule === 'mega' && maSpeciesList.length > 0) return [...maSpeciesList];
        return [...allSpeciesList];
    }, [allSpeciesList, maSpeciesList, translationsReady, activeBox?.rule, boxesState?.activeBoxId]);
    const translatedMovesList = useMemo(() => [...availableMoves], [availableMoves, translationsReady]);

    // Derived active abilities based on editMode
    const availableAbilities = editMode === 'user' ? userAvailableAbilities : opponentAvailableAbilities;

    // Effect: Fetch learnset when species changes. Under M-A (mega rule), pulls from
    // the Champions-specific learnset file (scraped from pokebase.app). Falls back to
    // the generic Showdown learnset for other rules or if the species isn't in the
    // M-A roster.
    useEffect(() => {
        if (!activeConfig) return;
        const species = activeConfig.species;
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
    }, [activeConfig?.species, activeBox?.rule, boxesState?.activeBoxId]);



    // Global Field State (v2.4)
    const [globalField, setGlobalField] = useState<GlobalFieldState>({
        weather: 'None',
        terrain: 'None',
        userSide: { isReflect: false, isLightScreen: false, isFriendGuard: false, isHelpingHand: false },
        opponentSide: { isReflect: false, isLightScreen: false, isFriendGuard: false },
        global: { isSwordOfRuin: false, isBeadsOfRuin: false, isTabletsOfRuin: false, isVesselOfRuin: false, isFairyAura: false, isDarkAura: false, isAuraBreak: false, isSpreadDamage: true, faintedTeammates: 0 }
    });

    // Force re-render on mount
    // Force re-render on mount
    useEffect(() => {
    }, []);

    // Constants
    const TERA_TYPES = [
        'Normal', 'Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Fighting', 'Poison', 'Ground',
        'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy', 'Stellar'
    ];

    const RELEVANT_ITEMS = [
        '', // None
        'Choice Specs', 'Choice Band', 'Choice Scarf',
        'Life Orb', 'Assault Vest', 'Focus Sash',
        'Booster Energy', 'Clear Amulet', 'Covert Cloak',
        'Leftovers', 'Sitrus Berry', 'Rocky Helmet',
        'Expert Belt', 'Black Glasses', 'Charcoal', 'Mystic Water', 'Miracle Seed', 'Magnet',
        'Sharp Beak', 'Twisted Spoon', 'Never-Melt Ice', 'Dragon Claw', 'Silk Scarf',
        'Weakness Policy', 'Light Clay', 'Throat Spray'
    ];

    // Load config handler
    const handleLoadConfig = (speciesOrFile: string) => {
        handleLoadUserPokemon(speciesOrFile);
    };

    // Rule-aware Pokemon data lookup. Under M-A (mega rule), pulls stats/abilities/types
    // from the Champions-specific database so Champions-new megas get correct values;
    // falls back to the generic pokedex otherwise (or if the species isn't in the M-A roster).
    const fetchPokemonDataForRule = async (species: string) => {
        const activeBoxRule = activeBox?.rule ??
            (Object.entries(RULE_BOX_MAP).find(([, id]) => id === boxesState?.activeBoxId)?.[0] as BattleRule | undefined);
        if (activeBoxRule === 'mega') {
            const res = await getMaPokemonData(species);
            if (res.success) return res;
        }
        return getPokemonData(species);
    };

    const handleLoadUserPokemon = (inputVal: string) => {
        setSelectedConfig(inputVal);

        const engSpecies = toEnglish(inputVal) || inputVal;
        if (!engSpecies) return;

        // Immediately set config from local data (no server round-trip)
        const userSaved = loadUserDefault(engSpecies);
        const template = defaultBoxOpponents.find((o: any) => o.species === engSpecies);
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
        setSelectedOpponentId(null);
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
                    ivs: (meta as any).ivs || { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                    ranks: (meta as any).ranks || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }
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
            const template = defaultBoxOpponents.find((o: any) => o.species === name);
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

    const handleEditOpponent = async (opp: UserPokemonConfig & { id: string; extraLabel?: string; customLabel?: string }) => {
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
        setCustomLabel((opp as any).customLabel || opp.extraLabel?.replace(/[()]/g, '') || '');
        // Ensure we're in manage detail mode so the edit form renders inline.
        if (editMode !== 'manage') {
            setEditMode('manage');
        }
        if (manageScreen !== 'detail') {
            setManageScreen('detail');
        }
        setSelectedOpponentId(opp.id);
        setIsAddingNew(false);
    };

    const handleUpdateCustomOpponent = () => {
        if (!opponentConfig || !boxesState || !editingBox) return;
        const targetId = (opponentConfig as any).id;
        if (!targetId) return;

        // Find sibling variants via groupId — every entry added together (manual
        // add, PokePaste import, mega auto-spawn) shares one groupId. This avoids
        // false matches against unrelated copies of the same species elsewhere
        // in the box.
        const target = (editingBox.opponents as any[]).find(m => m.id === targetId);
        const targetGroupId = target?.groupId;
        const siblingIds = new Set<string>();
        siblingIds.add(targetId);
        if (targetGroupId) {
            (editingBox.opponents as any[]).forEach(o => {
                if (o.groupId === targetGroupId) siblingIds.add(o.id);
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
        const updatedOpponents = editingBox.opponents.map((opp: any) => {
            if (!siblingIds.has(opp.id)) return opp;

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
        if (!editingBox.opponents.find((o: any) => o.id === targetId)) {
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
                    ? { ...box, opponents: updatedOpponents as any }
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
        if (!opponentConfig || !(opponentConfig as any).id) return;
        const timer = setTimeout(() => handleUpdateRef.current(), 300);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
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

        const branchFn = AbilityBranches[configToSave.ability];

        let newOpponents: any[];

        const groupId = `group-${Date.now()}`;

        if (branchFn) {
            // Generate variants
            const branches = branchFn(configToSave as any);
            newOpponents = branches.map((b, idx) => ({
                ...configToSave,
                ...b,
                id: `${targetBoxId}-custom-${Date.now()}-${idx}`,
                groupId,
                customLabel: (customLabel.trim() ? `${customLabel.trim()} ` : '') + (b.extraLabel || '').replace(/[()]/g, ''),
            }));
            setSaveMessage(`Added Set (${newOpponents.length})!`);
        } else {
            // Standard Single Add
            newOpponents = [{
                ...configToSave,
                id: `${targetBoxId}-custom-${Date.now()}`,
                groupId,
                customLabel: customLabel.trim() || undefined
            }];
            setSaveMessage('Added New!');
        }

        setBoxesState({
            ...boxesState,
            boxes: boxesState.boxes.map(box =>
                box.id === targetBoxId
                    ? { ...box, opponents: [...box.opponents, ...newOpponents] as any }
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
        const target = editingBox.opponents.find((o: any) => o.id === targetId);
        if (!target) return [targetId];
        const gid = (target as any).groupId;
        // No groupId (legacy data) → fall back to individual only
        if (!gid) return [targetId];
        return editingBox.opponents
            .filter((o: any) => o.groupId === gid)
            .map((o: any) => o.id);
    };

    const handleDeleteOverride = (id: string) => {
        if (!boxesState || !editingBox) return;
        const groupIds = getVariantGroupIds(id);
        const editingBoxId = editingBox.id;
        setBoxesState({
            ...boxesState,
            boxes: boxesState.boxes.map(box =>
                box.id === editingBoxId
                    ? { ...box, opponents: box.opponents.filter((o: any) => !groupIds.includes(o.id)) }
                    : box
            )
        });
    };

    // Reorder opponents by moving all items of `fromKey` group to the position of `toKey` group.
    // Group key matches the dedup logic used in the list rendering.
    const getOpponentGroupKey = (o: any): string =>
        o.groupId || `${o.species}|${o.ability}|${o.item}`;

    const handleReorderOpponents = (fromKey: string, toKey: string) => {
        if (!boxesState || !editingBox || fromKey === toKey) return;
        const opps = editingBox.opponents as any[];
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
                    ? { ...box, opponents: reordered as any }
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

    // Box Management Functions
    const handleSwitchBox = (boxId: string) => {
        if (!boxesState) return;
        setBoxesState({
            ...boxesState,
            activeBoxId: boxId
        });
        setTargetBoxId(boxId); // Update target box when switching
    };

    const activeRule: BattleRule | null = (() => {
        // User-created boxes carry their rule directly; system boxes fall back to RULE_BOX_MAP.
        if (activeBox?.rule) return activeBox.rule;
        const activeId = boxesState?.activeBoxId;
        const entry = Object.entries(RULE_BOX_MAP).find(([, boxId]) => boxId === activeId);
        return entry ? (entry[0] as BattleRule) : null;
    })();

    const handleSwitchRule = (rule: BattleRule) => {
        handleSwitchBox(RULE_BOX_MAP[rule]);
        // Reset Dynamax/Gigantamax toggles when leaving Dynamax rule
        if (rule !== 'dynamax') {
            setCalcSettings(prev => ({ ...prev, isDynamaxed: false, isGigantamax: false }));
        }
    };

    const handleCreateBox = () => {
        if (!boxesState || !newBoxName.trim()) return;
        const newBox = createBox(newBoxName.trim(), newBoxRule);
        setBoxesState({
            ...boxesState,
            boxes: [...boxesState.boxes, newBox],
            activeBoxId: newBox.id
        });
        setNewBoxName('');
        setNewBoxRule('mega');
        setCreateBoxModalOpen(false);
    };

    const handleRenameBox = () => {
        if (!boxesState || !activeBox || activeBox.isDefault || !newBoxName.trim()) return;
        setBoxesState({
            ...boxesState,
            boxes: boxesState.boxes.map(box =>
                box.id === activeBox.id ? { ...box, name: newBoxName.trim() } : box
            )
        });
        setNewBoxName('');
        setRenameBoxModalOpen(false);
    };

    const handleDeleteBox = () => {
        if (!boxesState || !activeBox || activeBox.isDefault) return;
        const remainingBoxes = boxesState.boxes.filter(box => box.id !== activeBox.id);
        // Fallback to first non-default user box, or keep current activeBoxId
        const fallback = remainingBoxes.find(b => b.id !== 'default' && !b.isDefault) || remainingBoxes[0];
        setBoxesState({
            boxes: remainingBoxes,
            activeBoxId: fallback?.id || 'default'
        });
    };

    const handleCloneBox = () => {
        if (!boxesState || !activeBox) return;
        const clonedBox = cloneBox(activeBox, `${activeBox.name} (コピー)`);
        setBoxesState({
            ...boxesState,
            boxes: [...boxesState.boxes, clonedBox],
            activeBoxId: clonedBox.id
        });
    };

    // --- New two-screen team management handlers ---

    // Open the detail screen for a specific team without changing which team is
    // used for damage calculations. The user picks "use this team" explicitly.
    const handleSelectTeamForDetail = (boxId: string) => {
        setSelectedTeamId(boxId);
        setManageScreen('detail');
    };

    const handleBackToTeamList = () => {
        setManageScreen('list');
        setSelectedTeamId(null);
    };

    // Mark a team as the calculation-active team. Independent of which team
    // is currently being viewed/edited.
    const handleSetActiveTeam = (boxId: string) => {
        if (!boxesState) return;
        setBoxesState({ ...boxesState, activeBoxId: boxId });
        setTargetBoxId(boxId);
    };

    // Inline name edit for non-default teams. Default (system) teams are read-only
    // because syncSystemBox would just overwrite them on next reload.
    const handleRenameTeamInline = (boxId: string, newName: string) => {
        if (!boxesState) return;
        const target = boxesState.boxes.find(b => b.id === boxId);
        if (!target || target.isDefault) return;
        setBoxesState({
            ...boxesState,
            boxes: boxesState.boxes.map(b =>
                b.id === boxId ? { ...b, name: newName } : b
            ),
        });
    };

    // Quick-create a new team with auto-named placeholder ("Untitled N").
    // Mirrors Showdown's "New Team" button which immediately drops you into
    // the teambuilder for the just-created team.
    const handleNewTeamQuick = () => {
        if (!boxesState) return;
        // Find next available "Untitled N" suffix
        let n = 1;
        const existing = new Set(boxesState.boxes.map(b => b.name));
        while (existing.has(`Untitled ${n}`)) n++;
        const newBox = createBox(`Untitled ${n}`, 'mega');
        setBoxesState({
            ...boxesState,
            boxes: [...boxesState.boxes, newBox],
        });
        // Open the new team's detail screen but don't auto-activate it.
        setSelectedTeamId(newBox.id);
        setManageScreen('detail');
    };

    // Delete a non-default team from the list view (no confirmation modal —
    // confirm() is sufficient and consistent with the existing pokemon delete UX).
    const handleDeleteTeamFromList = (boxId: string) => {
        if (!boxesState) return;
        const target = boxesState.boxes.find(b => b.id === boxId);
        if (!target || target.isDefault) return;
        if (!confirm(`チーム「${target.name}」を削除しますか？`)) return;
        const remainingBoxes = boxesState.boxes.filter(b => b.id !== boxId);
        let newActiveId = boxesState.activeBoxId;
        if (newActiveId === boxId) {
            // Fallback to first non-default user box
            const fallback = remainingBoxes.find(b => b.id !== 'default' && !b.isDefault);
            newActiveId = fallback?.id || remainingBoxes[0]?.id || 'default';
        }
        setBoxesState({
            boxes: remainingBoxes,
            activeBoxId: newActiveId,
        });
        // If we were viewing it in detail, bounce back to list
        if (selectedTeamId === boxId) {
            setSelectedTeamId(null);
            setManageScreen('list');
        }
    };

    // Return up to N unique pokemon species in the team for icon previews.
    // Dedupes by groupId so the user sees one icon per logical pokemon.
    const getTeamFirstSpecies = (box: PokemonBox, n: number): string[] => {
        const seen = new Set<string>();
        const species: string[] = [];
        for (const opp of box.opponents as any[]) {
            const gid = opp.groupId || `${opp.species}|${opp.ability}|${opp.item}`;
            if (seen.has(gid)) continue;
            seen.add(gid);
            species.push(opp.species);
            if (species.length >= n) break;
        }
        return species;
    };

    const handleImportPokePaste = () => {
        if (!boxesState || !editingBox || !importText.trim()) return;
        const { configs, droppedItems, droppedAbilities, addedMegas } = parseMultiplePokePaste(importText);
        if (configs.length === 0) {
            alert('PokePaste形式が正しくありません');
            return;
        }

        // Convert imported configs to opponents with proper IDs
        // Apply AbilityBranches if applicable
        const newOpponents: any[] = [];
        let timestamp = Date.now();
        const editingBoxId = editingBox.id;

        configs.forEach((config) => {
            const branchFn = AbilityBranches[config.ability];
            // Each imported pokemon (and its branched variants) shares one groupId
            // so the list view can collapse them and edit/delete can sync siblings.
            const groupId = `group-import-${timestamp}`;

            if (branchFn) {
                // Generate variants for abilities like Intimidate, Weather Setters, etc.
                const branches = branchFn(config as any);
                branches.forEach((branch, idx) => {
                    newOpponents.push({
                        ...branch,
                        id: `${editingBoxId}-custom-${timestamp}-${idx}`,
                        groupId,
                    });
                });
                timestamp++; // Increment to avoid ID collisions
            } else {
                // Standard single opponent
                newOpponents.push({
                    ...config,
                    id: `${editingBoxId}-custom-${timestamp}`,
                    groupId,
                    extraLabel: ''
                });
                timestamp++;
            }
        });

        setBoxesState({
            ...boxesState,
            boxes: boxesState.boxes.map(box =>
                box.id === editingBoxId
                    ? { ...box, opponents: [...box.opponents, ...newOpponents] }
                    : box
            )
        });

        setImportText('');
        setImportModalOpen(false);

        // Compose success message, including any items/abilities that were
        // replaced because they're not legal under Regulation M-A.
        const lines = [`${configs.length}体のポケモンを ${newOpponents.length}バリアントとしてインポートしました`];
        if (addedMegas.length > 0) {
            lines.push('');
            lines.push('以下のポケモンはメガストーンを持っていたため、メガシンカ後の個体も自動追加しました:');
            for (const d of addedMegas) {
                lines.push(`  ・${t(d.baseSpecies)} → ${t(d.megaSpecies)}`);
            }
        }
        if (droppedItems.length > 0) {
            lines.push('');
            lines.push('以下の持ち物はm-aルール対象外のため、持ち物なしでインポートしました:');
            for (const d of droppedItems) {
                lines.push(`  ・${t(d.species)}: ${t(d.item)} (${d.item})`);
            }
        }
        if (droppedAbilities.length > 0) {
            lines.push('');
            lines.push('以下の特性はそのポケモンが本来持たない特性のため、第1特性に置き換えました:');
            for (const d of droppedAbilities) {
                lines.push(`  ・${t(d.species)}: ${t(d.ability)} → ${t(d.replacedWith)}`);
            }
        }
        alert(lines.join('\n'));
    };

    const handleExportBox = (language: 'en' | 'ja') => {
        if (!editingBox) return;
        // Filter out excluded, then deduplicate by groupId (export one per variant group)
        const seenGroups = new Set<string>();
        const visibleOpponents = (editingBox.opponents as any[])
            .filter(o => !editingExcludedIds.includes(o.id))
            .filter(o => {
                const gid = o.groupId || `${o.species}|${o.ability}|${o.item}`;
                if (seenGroups.has(gid)) return false;
                seenGroups.add(gid);
                return true;
            });
        const exported = formatMultipleToPokePaste(visibleOpponents, language);
        setExportText(exported);
        setExportModalOpen(true);
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text).then(() => {
            alert('クリップボードにコピーしました');
        }).catch(() => {
            alert('コピーに失敗しました');
        });
    };

    // ...


    // Sorted line results — sort by 必要実数値 (real stat) instead of 必要SP since
    // the SP column now mixes nature-boosted (↑) and neutral entries which can't
    // be directly compared by SP alone.
    const sortedOffensiveLines = useMemo(() => {
        if (offLineSortOrder === 'default' || !results?.offensiveLine) return results?.offensiveLine || [];
        return [...results.offensiveLine].sort((a: any, b: any) => {
            const sA = extractOffensiveRealStat(a['必要実数値']);
            const sB = extractOffensiveRealStat(b['必要実数値']);
            return offLineSortOrder === 'asc' ? sA - sB : sB - sA;
        });
    }, [results?.offensiveLine, offLineSortOrder]);

    const sortedDefLinePhys = useMemo(() => {
        if (defLinePhysSortOrder === 'default' || !results?.defenseLine?.physical) return results?.defenseLine?.physical || [];
        return [...results.defenseLine.physical].sort((a: any, b: any) => {
            const sA = extractDefensiveRealStat(a['必要実数値']);
            const sB = extractDefensiveRealStat(b['必要実数値']);
            return defLinePhysSortOrder === 'asc' ? sA - sB : sB - sA;
        });
    }, [results?.defenseLine?.physical, defLinePhysSortOrder]);

    const sortedDefLineSpec = useMemo(() => {
        if (defLineSpecSortOrder === 'default' || !results?.defenseLine?.special) return results?.defenseLine?.special || [];
        return [...results.defenseLine.special].sort((a: any, b: any) => {
            const sA = extractDefensiveRealStat(a['必要実数値']);
            const sB = extractDefensiveRealStat(b['必要実数値']);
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
            const activeOpps = metaOpponents.filter((o: any) => !excludedIds.includes(o.id));

            // 3. Process (Translate Moves) and ensure all required fields
            const processedOpponents = activeOpps.map((o: any) => {
                // Ensure moves is an array
                if (!Array.isArray(o.moves)) {
                    return null; // Skip this opponent
                }

                const ranks = o.ranks || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
                return {
                    ...o,
                    moves: o.moves.map((m: any) => toEnglish(m || '')),
                    level: o.level || 50,
                    ivs: o.ivs || { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                    ranks: ranks,
                    boosts: ranks,
                    teraType: activeRule === 'tera' ? o.teraType : undefined,
                };
            }).filter(o => o !== null); // Remove null entries

            // SERVER ACTION CALL (Restored)
            // Note: The logic.ts optimization applies here too!
            const res = await calculateCustom(calculationConfig, globalField, processedOpponents, calcSettings);
            if (res.success) {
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

    // Champions: SP values (0-32 per stat, 66 total)
    const getTotalSPs = () => {
        if (!activeConfig) return 0;
        return Object.values(activeConfig.evs).reduce((a, b) => a + b, 0);
    };
    // Alias for legacy code references
    const getTotalEVs = getTotalSPs;

    const updateSP = (stat: keyof PokemonStats, value: number) => {
        if (!activeConfig) return;

        // 1. Enforce Max 32 per stat (min 0)
        let newValue = Math.max(0, Math.min(32, value));

        // 2. Enforce Global 66 SP Limit
        const currentTotal = getTotalSPs();
        const currentVal = activeConfig.evs[stat];
        const budget = 66 - (currentTotal - currentVal);

        if (newValue > budget) {
            newValue = Math.max(0, budget);
        }

        updateActiveConfig({
            ...activeConfig,
            evs: { ...activeConfig.evs, [stat]: newValue }
        });
    };
    // Alias for legacy references
    const updateEV = updateSP;

    const getNatureMultiplier = (nature: string, stat: keyof PokemonStats): number => {
        const plus: Record<string, keyof PokemonStats> = {
            'Adamant': 'atk', 'Lonely': 'atk', 'Brave': 'atk', 'Naughty': 'atk',
            'Bold': 'def', 'Relaxed': 'def', 'Impish': 'def', 'Lax': 'def',
            'Modest': 'spa', 'Mild': 'spa', 'Quiet': 'spa', 'Rash': 'spa',
            'Calm': 'spd', 'Gentle': 'spd', 'Sassy': 'spd', 'Careful': 'spd',
            'Timid': 'spe', 'Hasty': 'spe', 'Jolly': 'spe', 'Naive': 'spe'
        };
        const minus: Record<string, keyof PokemonStats> = {
            'Modest': 'atk', 'Timid': 'atk', 'Calm': 'atk', 'Bold': 'atk',
            'Adamant': 'spa', 'Impish': 'spa', 'Jolly': 'spa', 'Careful': 'spa',
            'Lonely': 'def', 'Hasty': 'def', 'Mild': 'def', 'Gentle': 'def',
            'Naughty': 'spd', 'Rash': 'spd', 'Lax': 'spd', 'Naive': 'spd',
            'Brave': 'spe', 'Relaxed': 'spe', 'Quiet': 'spe', 'Sassy': 'spe'
        };

        if (plus[nature] === stat) return 1.1;
        if (minus[nature] === stat) return 0.9;
        return 1.0;
    }

    // Champions: evs field stores SP values (0-32). IV always 31.
    // 1 SP = 1 final stat at Lv50. Since EV = SP × 8 (see calculator.ts), EV/4 = SP × 2,
    // so substitute 2*sp for EV/4 in the standard Lv50 formula.
    const calcRealStat = (stat: keyof PokemonStats, base: number, sp: number, nature: string) => {
        const level = 50;
        const iv = 31; // Always 31 in Champions
        if (stat === 'hp') {
            return Math.floor((base * 2 + iv + sp * 2) * level / 100) + level + 10;
        } else {
            const val = Math.floor((base * 2 + iv + sp * 2) * level / 100) + 5;
            return Math.floor(val * getNatureMultiplier(nature, stat));
        }
    }

    const renderStatSlider = (label: string, stat: keyof PokemonStats) => {
        if (!activeConfig) return null;
        const sp = activeConfig.evs[stat]; // SP value (0-32)
        const base = activeBaseStats?.[stat] ?? 100; // Fallback 100
        const real = calcRealStat(stat, base, sp, activeConfig.nature);

        // Determine label color based on nature modifiers
        const natureModifier = NATURE_MODIFIERS[activeConfig.nature] || { boosted: null, reduced: null };
        let labelColor = 'text-slate-500';
        if (natureModifier.boosted === stat) {
            labelColor = 'text-emerald-600'; // Boosted stat
        } else if (natureModifier.reduced === stat) {
            labelColor = 'text-sky-500'; // Reduced stat
        }

        return (
            <div className="flex items-center gap-2 sm:gap-4 py-1 min-w-0" key={stat}>
                <span className={`w-10 sm:w-12 text-xs sm:text-sm font-bold ${labelColor} flex-shrink-0`}>{label}</span>

                {/* Real Stat Display */}
                <div className="w-10 sm:w-12 text-center flex-shrink-0">
                    <span className="text-base sm:text-lg font-bold text-slate-900">{real}</span>
                </div>

                {/* SP Input (Champions: 0-32) */}
                <div className="flex flex-col items-center flex-shrink-0">
                    <span className="text-xs text-gray-500 hidden sm:block">SP</span>
                    <input
                        type="number"
                        min="0" max="32"
                        value={evInputs[stat] !== undefined ? evInputs[stat] : (sp || '')}
                        onChange={(e) => setEvInputs({ ...evInputs, [stat]: e.target.value })}
                        onFocus={(e) => setEvInputs({ ...evInputs, [stat]: String(sp || '') })}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.currentTarget.blur();
                            }
                        }}
                        onBlur={(e) => {
                            const val = e.target.value === '' ? 0 : parseInt(e.target.value);
                            if (!isNaN(val)) {
                                const clamped = Math.max(0, Math.min(32, val));
                                updateSP(stat, clamped);
                                setEvInputs((prev) => {
                                    const newInputs = { ...prev };
                                    delete newInputs[stat];
                                    return newInputs;
                                });
                            }
                        }}
                        placeholder="0"
                        className="w-12 sm:w-16 bg-white border border-slate-200 rounded px-1 sm:px-2 py-1 text-xs sm:text-sm text-center text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                </div>

                {/* Slider (0-32 SP) */}
                <input
                    type="range"
                    min="0" max="32" step="1"
                    value={sp || 0}
                    onChange={(e) => updateSP(stat, Number(e.target.value))}
                    className="flex-1 min-w-0 h-2 bg-slate-50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
            </div>
        );
    };

    const renderRankSelect = (label: string, stat: keyof PokemonStats, isOpponent: boolean = false) => {
        // Get rank value from active config
        const val = isOpponent
            ? (activeConfig?.ranks?.[stat] || 0)
            : (activeConfig?.ranks?.[stat] || 0);

        const onChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
            const newVal = Number(e.target.value);
            if (activeConfig) {
                updateActiveConfig({
                    ...activeConfig,
                    ranks: { ...activeConfig.ranks, [stat]: newVal } as PokemonStats
                });
            }
        };

        const colorClass = isOpponent ? "border-slate-300 focus:border-emerald-500" : "border-slate-300 focus:border-emerald-500";

        // Determine label color based on nature modifiers (only for user, not opponent)
        let labelColor = 'text-slate-500';
        if (!isOpponent && activeConfig) {
            const natureModifier = NATURE_MODIFIERS[activeConfig.nature] || { boosted: null, reduced: null };
            if (natureModifier.boosted === stat) {
                labelColor = 'text-emerald-600';
            } else if (natureModifier.reduced === stat) {
                labelColor = 'text-sky-500'; // Reduced stat
            }
        }

        return (
            <div className="flex flex-col items-center space-y-1" key={`${isOpponent ? 'opp' : 'user'}-${stat}`}>
                <span className={`text-xs ${labelColor} truncate w-full text-center`}>{label}</span>
                <select
                    value={val}
                    onChange={onChange}
                    className={`bg-gray-100 border ${colorClass} rounded px-0.5 sm:px-1 py-1 text-xs text-slate-900 focus:outline-none w-full text-center`}
                >
                    {[6, 5, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5, -6].map(v => (
                        <option key={v} value={v}>{v > 0 ? `+${v}` : v}</option>
                    ))}
                </select>
            </div>
        );
    };
    return (
        <div className="calculator-app w-full max-w-7xl mx-auto px-3 sm:px-6 space-y-6 sm:space-y-8">
            {/* Header Section */}
            <div className="hero-panel">
                <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
                    <span className="rule-badge">M-Aルール対応</span>
                    <span className="text-xs font-semibold text-slate-500">複数の相手を一度に比較</span>
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight sm:whitespace-nowrap text-slate-950">
                    ポケモン一括<br className="sm:hidden" />ダメージ計算
                </h1>
                <p className="mt-3 text-sm sm:text-base text-slate-600">
                    自分のポケモンを選ぶだけ。登録した相手へのダメージをまとめて確認できます。
                </p>
                <div className="flow-guide" aria-label="使い方">
                    <span className="flow-step is-active"><b>1</b> ポケモンを選ぶ</span>
                    <span className="flow-arrow" aria-hidden="true">›</span>
                    <span className="flow-step"><b>2</b> 条件を調整</span>
                    <span className="flow-arrow" aria-hidden="true">›</span>
                    <span className="flow-step"><b>3</b> 結果を比較</span>
                </div>
            </div>

            {/* Control Panel */}
            <div className="control-panel bg-white border border-slate-200 rounded-2xl p-3 sm:p-6 shadow-sm">

                {/* RULE SELECTOR — only m-a (mega) is shown right now. Other rules
                    are kept internally but hidden from the UI. */}
                <div className="hidden items-center gap-2 flex-wrap mb-4">
                    <span className="text-sm font-medium text-slate-500 whitespace-nowrap">ルール:</span>
                    {(Object.keys(RULE_BOX_MAP) as BattleRule[]).filter(rule => rule === 'mega').map(rule => (
                        <button
                            key={rule}
                            onClick={() => handleSwitchRule(rule)}
                            className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors border ${
                                activeRule === rule
                                    ? 'bg-emerald-500 text-white border-emerald-500'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                        >
                            {RULE_LABELS[rule]}
                        </button>
                    ))}
                    {/* Dynamax / Gigantamax 3-way selector — only shown when Dynamax rule is active */}
                    {activeRule === 'dynamax' && (
                        <div className="ml-2 flex rounded-lg border border-slate-300 overflow-hidden text-sm font-semibold">
                            {[
                                { label: 'OFF',       isDynamaxed: false, isGigantamax: false },
                                { label: 'ダイマ',    isDynamaxed: true,  isGigantamax: false },
                                { label: '巨大マックス', isDynamaxed: true, isGigantamax: true },
                            ].map(opt => {
                                const active = calcSettings.isDynamaxed === opt.isDynamaxed
                                    && (calcSettings.isGigantamax ?? false) === opt.isGigantamax;
                                return (
                                    <button
                                        key={opt.label}
                                        onClick={() => setCalcSettings(prev => ({
                                            ...prev,
                                            isDynamaxed: opt.isDynamaxed,
                                            isGigantamax: opt.isGigantamax,
                                        }))}
                                        className={`px-3 py-1 transition-colors ${
                                            active
                                                ? 'bg-purple-500 text-white'
                                                : 'bg-white text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* MODE TABS */}
                <div className="mode-switch mb-5" role="tablist" aria-label="編集する内容">
                    <button
                        onClick={() => { setEditMode('user'); setSelectedOpponentId(null); }}
                        role="tab"
                        aria-selected={editMode === 'user'}
                        className={`mode-switch-button ${editMode === 'user' ? 'is-active' : ''}`}
                    >
                        <span className="mode-icon" aria-hidden="true">●</span>
                        <span>自分のポケモン<small>計算する条件を設定</small></span>
                    </button>
                    <button
                        onClick={() => { setEditMode('manage'); setSelectedOpponentId(null); }}
                        role="tab"
                        aria-selected={editMode === 'manage'}
                        className={`mode-switch-button ${editMode === 'manage' ? 'is-active' : ''}`}
                    >
                        <span className="mode-icon" aria-hidden="true">◆</span>
                        <span>相手リスト<small>比較するチームを管理</small></span>
                    </button>
                </div>



                {/* Manage Mode UI */}
                {/* === SCREEN 1: Team picker (Showdown-style team list) === */}
                {editMode === 'manage' && manageScreen === 'list' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                        {/* Currently calculation-active team header */}
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                            <div className="text-xs text-slate-500 mb-1">計算に使うチーム</div>
                            <div className="flex items-center gap-2 text-lg font-bold text-slate-800">
                                <span className="text-emerald-600">●</span>
                                <span className="truncate">{activeBox?.name ?? '(なし)'}</span>
                            </div>
                        </div>

                        {/* New team button + team search */}
                        <div className="flex gap-2 items-center">
                            <button
                                onClick={handleNewTeamQuick}
                                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition-colors whitespace-nowrap"
                            >
                                + 新規チーム
                            </button>
                            <input
                                type="text"
                                placeholder="チームを検索..."
                                value={teamSearchText}
                                onChange={(e) => setTeamSearchText(e.target.value)}
                                className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                        </div>

                        {/* Team list — click row → opens detail screen.
                            Active team gets a highlight, default team has no delete button. */}
                        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                            {boxesState?.boxes
                                .filter(box => box.id === 'default' || !box.isDefault)
                                .filter(box => box.name.toLowerCase().includes(teamSearchText.toLowerCase()))
                                .map(box => {
                                    const isActive = box.id === boxesState?.activeBoxId;
                                    const previewSpecies = getTeamFirstSpecies(box, 6);
                                    const totalCount = box.opponents.length;
                                    return (
                                        <div key={box.id} className="flex items-center gap-2">
                                            {/* Card body — click opens detail */}
                                            <div
                                                onClick={() => handleSelectTeamForDetail(box.id)}
                                                className={`flex-1 p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between gap-2 ${
                                                    isActive
                                                        ? 'bg-emerald-50 border-emerald-300 hover:bg-emerald-100'
                                                        : 'bg-white border-slate-200 hover:bg-slate-50'
                                                }`}
                                            >
                                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                                    {/* Pokemon icon row (up to 6) */}
                                                    <div className="flex -space-x-1 flex-shrink-0">
                                                        {previewSpecies.length === 0 && (
                                                            <span className="text-xs text-slate-400 italic">(空)</span>
                                                        )}
                                                        {previewSpecies.map((sp, i) => (
                                                            <img
                                                                key={`${box.id}-icon-${i}`}
                                                                src={getIconUrl(sp)}
                                                                alt={sp}
                                                                className="w-7 h-7 object-contain pixelated"
                                                                loading="lazy"
                                                                onError={(e) => {
                                                                    (e.target as HTMLImageElement).style.display = 'none';
                                                                }}
                                                            />
                                                        ))}
                                                    </div>
                                                    {/* Team name + count */}
                                                    <div className="flex flex-col min-w-0">
                                                        <span className="font-bold text-slate-800 truncate">
                                                            {box.name}
                                                        </span>
                                                        <span className="text-xs text-slate-500">
                                                            {totalCount > 0 ? `${totalCount}匹` : '(空のチーム)'}
                                                        </span>
                                                    </div>
                                                </div>
                                                {/* Activate button — inside the card */}
                                                <div className="flex-shrink-0">
                                                    {isActive ? (
                                                        <span className="px-3 py-2 text-sm text-emerald-600 font-bold whitespace-nowrap">
                                                            ✓ 使用中
                                                        </span>
                                                    ) : box.id === 'default' ? (
                                                        <span className="px-3 py-2 text-xs text-slate-400 whitespace-nowrap">
                                                            テンプレート専用
                                                        </span>
                                                    ) : (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleSetActiveTeam(box.id);
                                                            }}
                                                            className="px-4 py-2 text-sm bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition-colors whitespace-nowrap shadow-sm"
                                                            title="このチームを計算に使う"
                                                        >
                                                            使う
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                            {/* Delete button — OUTSIDE the card to prevent accidental taps */}
                                            {!box.isDefault ? (
                                                <button
                                                    onClick={() => handleDeleteTeamFromList(box.id)}
                                                    className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-red-500/20 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                                                    title="チームを削除"
                                                >
                                                    🗑
                                                </button>
                                            ) : (
                                                <div className="w-9 flex-shrink-0" />
                                            )}
                                        </div>
                                    );
                                })}
                        </div>
                    </div>
                )}

                {/* === SCREEN 2 TOP: back button + activate button ===
                    The form panels (selection + stats) render right after this block
                    when editing a pokemon, so the edit UI visually sits between the
                    back button and the team name card. */}
                {editMode === 'manage' && manageScreen === 'detail' && editingBox && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                        {/* Top bar: bigger framed back button + activate button */}
                        <div className="flex items-center justify-between gap-2 bg-white border-2 border-slate-200 rounded-xl p-3 shadow-sm">
                            <button
                                onClick={() => {
                                    resetOpponentForm();
                                    handleBackToTeamList();
                                }}
                                className="flex items-center gap-2 px-5 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-base font-bold rounded-lg transition-colors shadow-sm"
                            >
                                <span className="text-xl">←</span>
                                チーム一覧に戻る
                            </button>
                            {boxesState?.activeBoxId === editingBox.id ? (
                                <span className="px-3 py-2 text-sm text-emerald-600 font-semibold whitespace-nowrap">
                                    ✓ 計算に使用中
                                </span>
                            ) : editingBox.id === 'default' ? (
                                <span className="px-3 py-2 text-xs text-slate-400 whitespace-nowrap">
                                    テンプレート専用
                                </span>
                            ) : (
                                <button
                                    onClick={() => handleSetActiveTeam(editingBox.id)}
                                    className="px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold rounded-lg transition-colors whitespace-nowrap"
                                >
                                    このチームを使う
                                </button>
                            )}
                        </div>
                    </div>
                )}

                <div className="flex flex-col gap-6">
                    {/* Form panels render for user/opponent tabs AND inline in manage
                        detail mode when a pokemon is being edited (opponentConfig set). */}
                    {(editMode !== 'manage' || (manageScreen === 'detail' && opponentConfig !== null)) && (
                        <div className="section-card p-4 bg-white rounded-xl border border-slate-200 space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                                <h2 className="text-lg font-semibold text-slate-700">
                                    {editMode === 'user'
                                        ? '自分のポケモンを選択'
                                        : (opponentConfig as any)?.id
                                            ? 'ポケモンを編集'
                                            : 'ポケモンを追加'}
                                </h2>
                                {/* Prominent close button — visible only in inline manage detail mode */}
                                {editMode === 'manage' && manageScreen === 'detail' && (
                                    <button
                                        onClick={() => resetOpponentForm()}
                                        className="w-10 h-10 flex items-center justify-center rounded-lg bg-red-50 hover:bg-red-100 border-2 border-red-300 text-red-500 hover:text-red-700 text-2xl font-bold transition-colors"
                                        title="閉じる"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                            {editMode === 'user' ? (
                                <div className="flex flex-col sm:flex-row gap-4 items-end">
                                    <div className="flex-grow w-full flex items-center gap-3">
                                        {/* User Pokemon Icon */}
                                        {currentConfig?.species && (
                                            <img
                                                key={currentConfig.species}
                                                src={getIconUrl(currentConfig.species)}
                                                alt={currentConfig.species}
                                                className="w-20 h-15 object-contain pixelated flex-shrink-0"
                                                title={t(currentConfig.species)}
                                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                            />
                                        )}
                                        {/* Autocomplete Combobox */}
                                        <div className="flex-grow max-w-md">
                                            <AutocompleteInput
                                                value={selectedConfig}
                                                onChange={setSelectedConfig}
                                                onSelect={handleLoadUserPokemon}
                                                itemList={translatedSpeciesList}
                                                placeholder="ポケモン名を入力して選択"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleCalculate}
                                        disabled={!currentConfig || isPending || !currentConfig.moves.some(m => m)}
                                        className={`primary-action w-full sm:w-auto text-white font-bold py-3 px-8 rounded-xl transition-all duration-200 active:scale-[.98] whitespace-nowrap ${!currentConfig || isPending || !currentConfig.moves.some(m => m)
                                            ? 'bg-slate-200 cursor-not-allowed opacity-50 text-slate-400'
                                            : 'bg-emerald-600 hover:bg-emerald-700'
                                            }`}
                                    >
                                        {isPending ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <svg className="animate-spin h-5 w-5 text-gray-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                計算しています…
                                            </span>
                                        ) : 'この条件で一括計算'}
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-3 w-full">
                                    {/* Pokemon Search + Add Button Row (same layout as user mode) */}
                                    <div className="flex flex-col sm:flex-row gap-4 items-end">
                                        <div className="flex-grow w-full flex items-center gap-3">
                                            {/* Opponent Pokemon Icon */}
                                            {opponentConfig?.species && (
                                                <img
                                                    key={opponentConfig.species}
                                                    src={getIconUrl(opponentConfig.species)}
                                                    alt={opponentConfig.species}
                                                    className="w-20 h-15 object-contain pixelated flex-shrink-0"
                                                    title={t(opponentConfig.species)}
                                                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                                />
                                            )}
                                            <div className="flex-grow max-w-md">
                                                {editMode === 'manage' && manageScreen === 'detail' && (opponentConfig as any)?.id ? (
                                                    <span className="text-lg font-bold text-slate-800">
                                                        {t(opponentConfig!.species)}
                                                    </span>
                                                ) : (
                                                    <AutocompleteInput
                                                        value={selectedOpponent}
                                                        onChange={setSelectedOpponent}
                                                        onSelect={handleLoadOpponent}
                                                        itemList={translatedSpeciesList}
                                                        placeholder="ポケモンを検索して追加..."
                                                    />
                                                )}
                                            </div>
                                        </div>
                                        {/* In manage detail edit mode (has id), auto-save handles
                                            updates so no add/update button is needed. For new
                                            pokemon (no id), show "追加" button. */}
                                        {!(editMode === 'manage' && manageScreen === 'detail' && (opponentConfig as any)?.id) && (
                                            <button
                                                onClick={handleAddCustomOpponent}
                                                disabled={!opponentConfig || !opponentConfig.species}
                                                className={`w-full sm:w-auto text-slate-900 font-bold py-3 px-8 rounded-lg shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95 whitespace-nowrap ${!opponentConfig || !opponentConfig.species
                                                    ? 'bg-slate-200 cursor-not-allowed opacity-50 text-slate-400'
                                                    : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/30'
                                                    }`}
                                            >
                                                {saveMessage || '追加'}
                                            </button>
                                        )}
                                    </div>

                                    {/* Remarks row. Box selector + update button are hidden in
                                        manage detail mode (target box is already known, updates
                                        are auto-saved). */}
                                    <div className="flex flex-col sm:flex-row gap-2 items-stretch w-full overflow-hidden">
                                        <input
                                            type="text"
                                            placeholder="備考 (メモを入力...)"
                                            value={opponentConfig?.remarks || ''}
                                            onChange={(e) => setOpponentConfig({ ...opponentConfig!, remarks: e.target.value })}
                                            className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none min-w-0"
                                        />
                                    </div>

                                </div>
                            )}
                        </div>

                    )}

                    {/* Stats Slider Section (activeConfig) - For User and Opponent modes */}
                    {activeConfig && (editMode !== 'manage' || (manageScreen === 'detail' && opponentConfig !== null)) && (
                        <div className="section-card p-4 bg-white rounded-xl border border-slate-200 space-y-4">
                            <div className="flex flex-wrap justify-between items-center border-b border-slate-200 pb-2 gap-4">
                                <h3 className="text-lg font-semibold text-slate-700">
                                    ステータス調整 ({editMode === 'user' ? '自分のポケモン' : '相手のポケモン'})
                                    <span className={`ml-4 text-sm ${getTotalSPs() > 66 ? 'text-red-400' : 'text-gray-400'}`}>
                                        合計SP: {getTotalSPs()}/66
                                    </span>
                                </h3>
                            </div>

                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 min-w-0">
                                {/* Ability Selector */}
                                <div className="flex flex-col items-start space-y-1 min-w-0 overflow-hidden">
                                    <span className="text-xs text-slate-500">特性</span>
                                    <select
                                        value={activeConfig.ability || ''}
                                        onChange={(e) => updateActiveConfig({ ...activeConfig, ability: e.target.value })}
                                        className="bg-white border border-slate-200 rounded px-2 py-1 text-sm text-slate-900 focus:border-emerald-500 w-full max-w-full"
                                    >
                                        {availableAbilities.length > 0 ? (
                                            availableAbilities.map((ab, idx) => (
                                                <option key={`${ab}-${idx}`} value={ab}>{t(ab)}</option>
                                            ))
                                        ) : (
                                            // Fallback if no list available yet
                                            <option value={activeConfig.ability}>{t(activeConfig.ability)}</option>
                                        )}
                                    </select>
                                </div>

                                {/* Item Selector */}
                                <div className="flex flex-col items-start space-y-1 min-w-0 overflow-hidden">
                                    <span className="text-xs text-slate-500">持ち物</span>
                                    <select
                                        value={activeConfig.item || ''}
                                        onChange={(e) => updateActiveConfig({ ...activeConfig, item: e.target.value })}
                                        className="bg-white border border-slate-200 rounded px-2 py-1 text-sm text-slate-900 focus:border-emerald-500 w-full max-w-full"
                                    >
                                        {(activeRule === 'z'
                                            ? ['--- Zクリスタル ---', ...Z_CRYSTAL_ITEMS.filter(i => i !== ''), '--- 通常の持ち物 ---', ...REFINED_ITEMS.filter(i => i !== '')]
                                            : activeRule === 'mega'
                                                // m-a rule: restricted to xlsx-allowed items + single Mega Stone placeholder
                                                ? [
                                                    '',
                                                    '--- 道具 ---', ...M_A_TOOL_ITEMS,
                                                    '--- きのみ ---', ...M_A_BERRY_ITEMS,
                                                    '--- 半減きのみ ---', ...M_A_RESIST_BERRY_ITEMS,
                                                    '--- メガストーン ---', MEGA_STONE_PLACEHOLDER,
                                                  ]
                                                : REFINED_ITEMS
                                        ).map((item, idx) => {
                                            const isHeader = item.startsWith('---');
                                            if (isHeader) return <option key={item + idx} value="" disabled style={{color:'#94a3b8', fontWeight:'bold'}}>{item.replace(/---/g,'').trim()}</option>;
                                            if (item === '') return <option key="none" value="">もちものなし</option>;
                                            return <option key={item} value={item}>{t(item)}</option>;
                                        })}
                                    </select>
                                </div>

                                {/* Tera Selector — テラスルールのみ表示 */}
                                {activeRule === 'tera' && (
                                <div className="flex flex-col items-start space-y-1">
                                    <span className="text-xs text-slate-500">テラスタイプ</span>
                                    <select
                                        value={
                                            activeConfig.species.includes('Terapagos') ? 'Stellar' : (activeConfig.teraType || 'Stellar')
                                        }
                                        onChange={(e) => updateActiveConfig({ ...activeConfig, teraType: e.target.value })}
                                        disabled={activeConfig.species.includes('Terapagos')}
                                        className={`bg-white border border-slate-200 rounded px-2 py-1 text-sm text-slate-900 focus:border-emerald-500 w-full ${activeConfig.species.includes('Terapagos') ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        {TERA_TYPES.map((type) => (
                                            <option key={type} value={type}>{tType(type)}</option>
                                        ))}
                                    </select>
                                </div>
                                )}

                                {/* Nature Selector */}
                                <div className="flex flex-col items-start space-y-1 min-w-0 overflow-hidden">
                                    <span className="text-xs text-slate-500">性格</span>
                                    <select
                                        value={activeConfig.nature}
                                        onChange={(e) => updateActiveConfig({ ...activeConfig, nature: e.target.value })}
                                        className="bg-white border border-slate-200 rounded px-2 py-1 text-sm text-slate-900 focus:border-emerald-500 w-full max-w-full"
                                    >
                                        {[
                                            // Neutral (no modifier)
                                            'Hardy', 'Docile', 'Serious', 'Bashful', 'Quirky',
                                            // A Up
                                            'Lonely', 'Adamant', 'Naughty', 'Brave',
                                            // B Up
                                            'Bold', 'Impish', 'Lax', 'Relaxed',
                                            // C Up
                                            'Modest', 'Mild', 'Rash', 'Quiet',
                                            // D Up
                                            'Calm', 'Gentle', 'Careful', 'Sassy',
                                            // S Up
                                            'Timid', 'Hasty', 'Jolly', 'Naive',
                                        ].map(n => (
                                            <option key={n} value={n}>{t(n)}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>


                            {/* Moves Section */}
                            <div className="border-t border-slate-200 pt-4">
                                <h4 className="text-sm font-bold text-slate-500 mb-2 flex items-center gap-2">
                                    技構成
                                    {isThinkingMoves && <span className="text-xs text-gray-500 animate-pulse">Loading learnset...</span>}
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {Array.from({ length: 4 }).map((_, index) => {
                                        const move = activeConfig?.moves[index] || '';
                                        // USER REQUEST: White color for all move labels (removed colored classes)

                                        return (
                                            <div key={index} className="flex flex-col space-y-1 w-full">
                                                <span className={`text-xs font-bold text-slate-500`}>技{index + 1}</span>
                                                <AutocompleteInput
                                                    value={move}
                                                    onChange={(val) => {
                                                        const newMoves = [...activeConfig.moves];
                                                        while (newMoves.length <= index) newMoves.push("");
                                                        newMoves[index] = val;
                                                        updateActiveConfig({ ...activeConfig, moves: newMoves });
                                                    }}
                                                    onSelect={(val) => {
                                                        const newMoves = [...activeConfig.moves];
                                                        while (newMoves.length <= index) newMoves.push("");
                                                        newMoves[index] = val;
                                                        updateActiveConfig({ ...activeConfig, moves: newMoves });
                                                    }}
                                                    itemList={translatedMovesList}
                                                />
                                            </div>
                                        )
                                    })}
                                </div>
                                {/* Datalist removed */}
                            </div>

                            <div className="mb-4 pt-4 border-t border-slate-200">
                                <h4 className="text-sm font-bold text-slate-500 mb-2">ランク補正</h4>
                                <div className="grid grid-cols-5 gap-1 sm:gap-2 w-full">
                                    {renderRankSelect('攻撃', 'atk')}
                                    {renderRankSelect('防御', 'def')}
                                    {renderRankSelect('特攻', 'spa')}
                                    {renderRankSelect('特防', 'spd')}
                                    {renderRankSelect('素早さ', 'spe')}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                                {renderStatSlider('HP', 'hp')}
                                {renderStatSlider('攻撃', 'atk')}
                                {renderStatSlider('防御', 'def')}
                                {renderStatSlider('特攻', 'spa')}
                                {renderStatSlider('特防', 'spd')}
                                {renderStatSlider('素早さ', 'spe')}
                            </div>
                        </div>
                    )}

                    {/* === SCREEN 2 BOTTOM: team name + add buttons + pokemon list ===
                        Positioned INSIDE the flex container after the form panels, so
                        when a pokemon is being edited inline (manage detail mode with
                        opponentConfig set), the edit form visually sits between the
                        back button (Screen 2 Top, above) and the team name below. */}
                    {editMode === 'manage' && manageScreen === 'detail' && editingBox && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                            {/* Editable team name (locked for default system team) */}
                            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                <label className="block text-xs text-slate-500 mb-1">チーム名</label>
                                <input
                                    type="text"
                                    value={editingBox.name}
                                    onChange={(e) => handleRenameTeamInline(editingBox.id, e.target.value)}
                                    disabled={editingBox.isDefault}
                                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-lg font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed"
                                />
                                {editingBox.isDefault && (
                                    <p className="text-xs text-slate-400 mt-1">デフォルトチームは名前を変更できません</p>
                                )}
                            </div>

                            {/* Add pokemon + PokePaste import/export */}
                            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                                <button
                                    onClick={() => {
                                        resetOpponentForm();
                                        setOpponentConfig({
                                            species: '', item: '', nature: 'Hardy', ability: '',
                                            evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                                            ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
                                            ranks: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                                            moves: ['', '', '', ''],
                                        } as any);
                                        setTargetBoxId(editingBox.id);
                                        setIsAddingNew(true);
                                    }}
                                    disabled={opponentConfig !== null && !(opponentConfig as any)?.id}
                                    className={`w-full px-4 py-2 font-bold rounded-lg transition-colors ${
                                        opponentConfig !== null && !(opponentConfig as any)?.id
                                            ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                                            : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                                    }`}
                                >
                                    + 新規ポケモン追加
                                </button>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200">
                                    <button
                                        onClick={() => setImportModalOpen(true)}
                                        className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors text-sm whitespace-nowrap overflow-hidden text-ellipsis"
                                    >
                                        PokePaste インポート
                                    </button>
                                    <button
                                        onClick={() => handleExportBox('ja')}
                                        className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors text-sm whitespace-nowrap overflow-hidden text-ellipsis"
                                    >
                                        エクスポート (日本語)
                                    </button>
                                    <button
                                        onClick={() => handleExportBox('en')}
                                        className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors text-sm whitespace-nowrap overflow-hidden text-ellipsis"
                                    >
                                        エクスポート (English)
                                    </button>
                                </div>
                            </div>

                            {/* Pokemon list (filter + cards) */}
                            <div className="flex gap-4 items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                <div className="flex-grow relative group">
                                    <input
                                        type="text"
                                        placeholder="リスト内を検索 (名前・持ち物・テラス)..."
                                        value={filterText}
                                        onChange={(e) => setFilterText(e.target.value)}
                                        className="block w-full px-3 py-3 border border-slate-200 rounded-lg leading-5 bg-white text-slate-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 sm:text-lg transition-all shadow-inner"
                                    />
                                </div>
                                <div className="text-sm font-medium text-slate-500 whitespace-nowrap bg-white px-3 py-2 rounded border border-slate-200">
                                    <span className="text-slate-500 text-xs block text-center">HIT</span>
                                    {(() => {
                                        const seenGroups = new Set<string>();
                                        const deduped = (editingOpponents as any[]).filter(o => {
                                            const gid = o.groupId || `${o.species}|${o.ability}|${o.item}`;
                                            if (seenGroups.has(gid)) return false;
                                            seenGroups.add(gid);
                                            return true;
                                        });
                                        const filtered = deduped.filter(o =>
                                            (t(o.species) + (o.extraLabel || '') + t(o.item || '') + t(o.teraType || '')).toLowerCase().includes(filterText.toLowerCase())
                                        );
                                        return <>{filtered.length} <span className="text-xs">/ {deduped.length}</span></>;
                                    })()}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[55vh] overflow-y-auto pr-2 custom-scrollbar">
                                {(() => {
                                    const displayList = editingOpponents as any[];
                                    // Collapse variant groups for display: 1 entry per groupId.
                                    // Toggling affects the whole group (all variants ON/OFF).
                                    // Fallback to species|ability|item for legacy data without groupId.
                                    const seenGroups = new Set<string>();
                                    const dedupedList = displayList.filter(o => {
                                        const gid = (o as any).groupId || `${o.species}|${o.ability}|${o.item}`;
                                        if (seenGroups.has(gid)) return false;
                                        seenGroups.add(gid);
                                        return true;
                                    });

                                    return dedupedList
                                        .filter(o => (t(o.species) + (o.extraLabel || '') + t(o.item || '') + t(o.teraType || '')).toLowerCase().includes(filterText.toLowerCase()))
                                        .map(o => {
                                            const groupIds = getVariantGroupIds(o.id);
                                            const isExcluded = groupIds.some(id => editingExcludedIds.includes(id));
                                            const groupKey = getOpponentGroupKey(o);
                                            const isDragging = draggedGroupKey === groupKey;
                                            const isDropTarget = dropTargetGroupKey === groupKey && draggedGroupKey !== null && draggedGroupKey !== groupKey;
                                            return (
                                                <div
                                                    key={o.id}
                                                    draggable
                                                    onDragStart={(e) => {
                                                        setDraggedGroupKey(groupKey);
                                                        e.dataTransfer.effectAllowed = 'move';
                                                    }}
                                                    onDragOver={(e) => {
                                                        if (!draggedGroupKey || draggedGroupKey === groupKey) return;
                                                        e.preventDefault();
                                                        e.dataTransfer.dropEffect = 'move';
                                                        if (dropTargetGroupKey !== groupKey) setDropTargetGroupKey(groupKey);
                                                    }}
                                                    onDragLeave={(e) => {
                                                        const next = e.relatedTarget as Node | null;
                                                        if (next && (e.currentTarget as Node).contains(next)) return;
                                                        if (dropTargetGroupKey === groupKey) setDropTargetGroupKey(null);
                                                    }}
                                                    onDrop={(e) => {
                                                        e.preventDefault();
                                                        if (draggedGroupKey && draggedGroupKey !== groupKey) {
                                                            handleReorderOpponents(draggedGroupKey, groupKey);
                                                        }
                                                        setDraggedGroupKey(null);
                                                        setDropTargetGroupKey(null);
                                                    }}
                                                    onDragEnd={() => {
                                                        setDraggedGroupKey(null);
                                                        setDropTargetGroupKey(null);
                                                    }}
                                                    className={`p-3 rounded-lg border transition-all duration-200 flex items-center justify-between group cursor-grab active:cursor-grabbing ${isExcluded ? 'bg-slate-50 border-slate-200 text-slate-400' : 'bg-white border-slate-300 text-slate-800'} ${isDragging ? 'opacity-40' : ''} ${isDropTarget ? 'ring-2 ring-emerald-500 ring-offset-1' : ''}`}
                                                >
                                                    <div className="flex items-center gap-3 overflow-hidden cursor-pointer flex-grow"
                                                        onClick={() => {
                                                            // Toggle entire variant group (発動+未発動 together)
                                                            updateExcludedIds(prev =>
                                                                groupIds.some(id => prev.includes(id))
                                                                    ? prev.filter(i => !groupIds.includes(i))
                                                                    : [...prev, ...groupIds]
                                                            );
                                                        }}
                                                    >
                                                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${!isExcluded ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300'}`}>
                                                            {!isExcluded && <svg className="w-3 h-3 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                                        </div>
                                                        <div className="flex-shrink-0 mr-3">
                                                            <img
                                                                src={getIconUrl(o.species)}
                                                                alt={o.species}
                                                                className="w-8 h-8 object-contain pixelated"
                                                                loading="lazy"
                                                                onError={(e) => {
                                                                    (e.target as HTMLImageElement).style.display = 'none';
                                                                }}
                                                            />
                                                        </div>
                                                        <div className="flex flex-col truncate">
                                                            <span className="font-bold truncate">{t(o.species)} <span className="text-xs font-normal opacity-70">{o.extraLabel}</span></span>
                                                            <span className="text-[10px] opacity-60 truncate">{t(o.item || 'No Item')} / {t(o.ability)}</span>
                                                        </div>
                                                    </div>

                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleEditOpponent(o as any);
                                                            }}
                                                            className="w-8 h-8 flex items-center justify-center rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
                                                            title="Edit configuration"
                                                        >
                                                            ✎
                                                        </button>
                                                        {(o.id as string).includes('-custom-') && (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    if (confirm('Delete custom opponent?')) handleDeleteOverride(o.id);
                                                                }}
                                                                className="w-8 h-8 flex items-center justify-center rounded hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-colors"
                                                                title="Delete"
                                                            >
                                                                ×
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        });
                                })()}
                            </div>
                        </div>
                    )}

                    {editMode === 'user' && (
                        <details className="advanced-panel bg-white rounded-xl border border-slate-200">
                            <summary className="advanced-summary">
                                <span>
                                    <strong>環境・サポート設定</strong>
                                    <small>天候・フィールド・壁などを使う場合だけ設定</small>
                                </span>
                                <span className="summary-chevron" aria-hidden="true">⌄</span>
                            </summary>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                {/* Weather & Terrain */}
                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <h4 className="text-sm font-bold text-slate-500">天候</h4>
                                        <select
                                            value={globalField.weather || 'None'}
                                            onChange={(e) => setGlobalField({ ...globalField, weather: e.target.value as any })}
                                            className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                                        >
                                            <option value="None">なし / 自動</option>
                                            <option value="Sun">晴れ</option>
                                            <option value="Rain">雨</option>
                                            <option value="Sand">砂嵐</option>
                                            <option value="Snow">雪</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-sm font-bold text-slate-500">フィールド</h4>
                                        <select
                                            value={globalField.terrain || 'None'}
                                            onChange={(e) => setGlobalField({ ...globalField, terrain: e.target.value as any })}
                                            className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                                        >
                                            <option value="None">なし / 自動</option>
                                            <option value="Electric">エレキフィールド</option>
                                            <option value="Grassy">グラスフィールド</option>
                                            <option value="Psychic">サイコフィールド</option>
                                            <option value="Misty">ミストフィールド</option>
                                        </select>
                                    </div>
                                    {/* Spread Damage Rule */}
                                    <div className="space-y-1 pt-1">
                                        <h4 className="text-sm font-bold text-slate-500">ルール</h4>
                                        <label className="flex items-center space-x-2 cursor-pointer bg-slate-50/50 p-2 rounded border border-slate-200">
                                            <input
                                                type="checkbox"
                                                checked={globalField.global.isSpreadDamage ?? true}
                                                onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isSpreadDamage: e.target.checked } })}
                                                className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500"
                                            />
                                            <span className="text-sm text-gray-600">
                                                全体技: ダブルダメージ<br />
                                                (0.75倍補正あり)
                                            </span>
                                        </label>
                                    </div>
                                    {/* Multi-Hit Count */}
                                    <div className="space-y-1 pt-1">
                                        <h4 className="text-sm font-bold text-slate-500">連続攻撃</h4>
                                        <select
                                            value={globalField.global.multiHitCount ?? 5}
                                            onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, multiHitCount: parseInt(e.target.value) } })}
                                            className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                                        >
                                            <option value="2">2回</option>
                                            <option value="3">3回</option>
                                            <option value="4">4回</option>
                                            <option value="5">5回 (スキルリンク)</option>
                                        </select>
                                    </div>
                                    {/* Fainted Teammates (Last Respects / Supreme Overlord) */}
                                    <div className="space-y-1 pt-1">
                                        <h4 className="text-sm font-bold text-slate-500">ポケモンが倒された数</h4>
                                        <select
                                            value={globalField.global.faintedTeammates ?? 0}
                                            onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, faintedTeammates: parseInt(e.target.value) } })}
                                            className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                                            title="おはかまいり / そうだいしょう に反映"
                                        >
                                            <option value="0">0匹</option>
                                            <option value="1">1匹</option>
                                            <option value="2">2匹</option>
                                            <option value="3">3匹</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Ally Side */}
                                <div className="space-y-2">
                                    <h4 className="text-sm font-bold text-slate-500">味方側</h4>
                                    <div className="space-y-1">
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={globalField.userSide.isReflect} onChange={(e) => setGlobalField({ ...globalField, userSide: { ...globalField.userSide, isReflect: e.target.checked } })} className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500" />
                                            <span className="text-sm text-gray-600">リフレクター</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={globalField.userSide.isLightScreen} onChange={(e) => setGlobalField({ ...globalField, userSide: { ...globalField.userSide, isLightScreen: e.target.checked } })} className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500" />
                                            <span className="text-sm text-gray-600">ひかりのかべ</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={globalField.userSide.isFriendGuard} onChange={(e) => setGlobalField({ ...globalField, userSide: { ...globalField.userSide, isFriendGuard: e.target.checked } })} className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500" />
                                            <span className="text-sm text-gray-600">フレンドガード</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={globalField.userSide.isHelpingHand} onChange={(e) => setGlobalField({ ...globalField, userSide: { ...globalField.userSide, isHelpingHand: e.target.checked } })} className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500" />
                                            <span className="text-sm text-gray-600">てだすけ</span>
                                        </label>
                                    </div>
                                </div>

                                {/* Opponent Side */}
                                <div className="space-y-2">
                                    <h4 className="text-sm font-bold text-slate-500">相手側</h4>
                                    <div className="space-y-1">
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={globalField.opponentSide.isReflect} onChange={(e) => setGlobalField({ ...globalField, opponentSide: { ...globalField.opponentSide, isReflect: e.target.checked } })} className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500" />
                                            <span className="text-sm text-gray-600">リフレクター</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={globalField.opponentSide.isLightScreen} onChange={(e) => setGlobalField({ ...globalField, opponentSide: { ...globalField.opponentSide, isLightScreen: e.target.checked } })} className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500" />
                                            <span className="text-sm text-gray-600">ひかりのかべ</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={globalField.opponentSide.isFriendGuard} onChange={(e) => setGlobalField({ ...globalField, opponentSide: { ...globalField.opponentSide, isFriendGuard: e.target.checked } })} className="rounded border border-slate-300 text-emerald-500 focus:ring-emerald-500" />
                                            <span className="text-sm text-gray-600">フレンドガード</span>
                                        </label>
                                    </div>
                                </div>

                                {/* Global Ruins */}
                                <div className="space-y-2">
                                    <h4 className="text-sm font-bold text-slate-500">災い</h4>
                                    <div className="space-y-1">
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={globalField.global.isSwordOfRuin} onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isSwordOfRuin: e.target.checked } })} className="rounded border border-slate-300 text-red-400 focus:ring-red-400" />
                                            <span className="text-sm text-gray-600">わざわいのつるぎ (B↓)</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={globalField.global.isBeadsOfRuin} onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isBeadsOfRuin: e.target.checked } })} className="rounded border border-slate-300 text-red-400 focus:ring-red-400" />
                                            <span className="text-sm text-gray-600">わざわいのたま (D↓)</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={globalField.global.isTabletsOfRuin} onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isTabletsOfRuin: e.target.checked } })} className="rounded border border-slate-300 text-red-400 focus:ring-red-400" />
                                            <span className="text-sm text-gray-600">わざわいのおふだ (A↓)</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={globalField.global.isVesselOfRuin} onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isVesselOfRuin: e.target.checked } })} className="rounded border border-slate-300 text-red-400 focus:ring-red-400" />
                                            <span className="text-sm text-gray-600">わざわいのうつわ (C↓)</span>
                                        </label>
                                    </div>
                                </div>

                                {/* Aura */}
                                <div className="space-y-2">
                                    <h4 className="text-sm font-bold text-slate-500">オーラ</h4>
                                    <div className="space-y-1">
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={globalField.global.isFairyAura} onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isFairyAura: e.target.checked } })} className="rounded border border-slate-300 text-pink-400 focus:ring-pink-400" />
                                            <span className="text-sm text-gray-600">フェアリーオーラ</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={globalField.global.isDarkAura} onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isDarkAura: e.target.checked } })} className="rounded border border-slate-300 text-purple-400 focus:ring-purple-400" />
                                            <span className="text-sm text-gray-600">ダークオーラ</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={globalField.global.isAuraBreak} onChange={(e) => setGlobalField({ ...globalField, global: { ...globalField.global, isAuraBreak: e.target.checked } })} className="rounded border border-slate-300 text-gray-400 focus:ring-gray-400" />
                                            <span className="text-sm text-gray-600">オーラブレイク</span>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {/* Detailed Settings Toggle */}
                            <div className="border-t border-slate-200 pt-4 mt-2">
                                <h4 className="text-sm font-bold text-slate-500 mb-2">詳細設定 (表示切替)</h4>
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <div className="flex-1 space-y-1">
                                        <span className="text-xs text-gray-500">特性の分岐</span>
                                        <select
                                            value={calcSettings.abilityVariantMode}
                                            onChange={(e) => setCalcSettings({ ...calcSettings, abilityVariantMode: e.target.value as VariantFilterMode })}
                                            className="w-full bg-white border border-slate-200 rounded px-2 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                                        >
                                            <option value="default">すべて (重複は省略)</option>
                                            <option value="active-only">発動のみ (Active Only)</option>
                                            <option value="inactive-only">未発動のみ (Inactive Only)</option>
                                        </select>
                                    </div>
                                    {/* テラスタルの分岐は m-a ルールでは不要のため非表示 */}
                                    <div className="flex-1 space-y-1">
                                        <span className="text-xs text-gray-500">その他</span>
                                        <div className="flex flex-col gap-2">
                                            <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
                                                <input
                                                    type="checkbox"
                                                    checked={calcSettings.excludeWeakMoves || false}
                                                    onChange={(e) => setCalcSettings({ ...calcSettings, excludeWeakMoves: e.target.checked })}
                                                    className="w-4 h-4 bg-white border border-slate-200 rounded focus:ring-1 focus:ring-emerald-500"
                                                />
                                                確定3発以下を除外
                                            </label>
                                            <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
                                                <input
                                                    type="checkbox"
                                                    checked={calcSettings.showRemarks || false}
                                                    onChange={(e) => setCalcSettings({ ...calcSettings, showRemarks: e.target.checked })}
                                                    className="w-4 h-4 bg-white border border-slate-200 rounded focus:ring-1 focus:ring-emerald-500"
                                                />
                                                備考を表示
                                            </label>
                                            <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
                                                <input
                                                    type="checkbox"
                                                    checked={calcSettings.defLineMode === 'efficient'}
                                                    onChange={(e) => setCalcSettings({ ...calcSettings, defLineMode: e.target.checked ? 'efficient' : 'hp-bias' })}
                                                    className="w-4 h-4 bg-white border border-slate-200 rounded focus:ring-1 focus:ring-emerald-500"
                                                />
                                                耐久ライン: 最大効率
                                            </label>
                                            <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
                                                <input
                                                    type="checkbox"
                                                    checked={saveToDefault}
                                                    onChange={(e) => setSaveToDefault(e.target.checked)}
                                                    className="w-4 h-4 bg-white border border-slate-200 rounded focus:ring-1 focus:ring-emerald-500"
                                                />
                                                計算時にデフォルトへ登録
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </details>
                    )}

                </div>
                {error && (
                    <div className="mt-4 p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
                        <span className="text-red-500 text-lg leading-none mt-0.5">⚠</span>
                        <div className="flex-1 min-w-0">
                            <p className="text-red-700 text-sm font-medium">計算中にエラーが発生しました</p>
                            <p className="text-red-500 text-xs mt-1 break-all">{error}</p>
                        </div>
                        <button
                            onClick={() => setError(null)}
                            className="text-red-400 hover:text-red-600 text-lg leading-none shrink-0"
                            aria-label="閉じる"
                        >✕</button>
                    </div>
                )}
            </div>

            {/* Results Section */}
            {
                results && (() => {
                    const doCopy = async (sections: any[]) => {
                        const ok = await copyTsv(sections);
                        setCopyStatus(ok ? 'コピーしました' : 'コピー失敗');
                        setTimeout(() => setCopyStatus(''), 1500);
                    };
                    const doDownload = (filename: string, sections: any[]) => {
                        downloadCsv(filename, sections);
                    };

                    return (
                    <section className="results-section space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500" aria-labelledby="results-heading">
                        <div className="flex items-end justify-between gap-4">
                            <div>
                                <p className="eyebrow">STEP 3</p>
                                <h2 id="results-heading" className="text-2xl sm:text-3xl font-black text-slate-950">計算結果</h2>
                            </div>
                            <span className="text-xs text-slate-500">タブを切り替えて比較できます</span>
                        </div>
                        {copyStatus && (
                            <div className="text-xs text-emerald-600 text-right">{copyStatus}</div>
                        )}
                        {/* Tabs */}
                        <div className="flex space-x-1 rounded-xl bg-slate-100 p-1 border border-slate-200">
                            {(['attack', 'defense', 'offensiveLine', 'defenseLine'] as const).map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`w-full rounded-lg py-2.5 text-sm font-medium leading-5 focus:outline-none transition-colors ${activeTab === tab
                                        ? 'bg-white text-slate-700 shadow-sm font-bold border border-slate-200'
                                        : 'text-slate-500 hover:bg-white/80 hover:text-slate-800'
                                        }`}
                                >
                                    {tab === 'attack' ? '攻撃側' : tab === 'defense' ? '防御側' : tab === 'offensiveLine' ? '攻撃ライン' : '防御ライン'}
                                </button>
                            ))}
                        </div>

                        {/* Content */}
                        <div className="bg-white rounded-2xl p-6 border border-slate-200 overflow-hidden shadow-sm">
                            <div className="overflow-x-auto min-w-full">
                                {activeTab === 'attack' && (
                                    <div>
                                        <div className="flex justify-end gap-2 mb-2">
                                            <button
                                                type="button"
                                                onClick={() => doCopy([{
                                                    headers: withRemarks(HEADERS_ATTACK, calcSettings.showRemarks || false),
                                                    rows: results.attack || [],
                                                }])}
                                                className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                            >
                                                コピー (スプシ用)
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => doDownload('attack.csv', [{
                                                    headers: withRemarks(HEADERS_ATTACK, calcSettings.showRemarks || false),
                                                    rows: results.attack || [],
                                                }])}
                                                className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                            >
                                                CSV出力
                                            </button>
                                        </div>
                                        <ResultsTable
                                            headers={withRemarks(HEADERS_ATTACK, calcSettings.showRemarks || false)}
                                            rows={results.attack}
                                        />
                                    </div>
                                )}
                                {activeTab === 'defense' && (
                                    <div className="space-y-8">
                                        <div>
                                            <div className="flex items-center justify-between mb-4">
                                                <h3 className="text-xl font-bold text-gray-800 px-2 border-l-4 border-slate-400">物理</h3>
                                                <div className="flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => doCopy([{
                                                            headers: withRemarks(HEADERS_DEF_PHYS, calcSettings.showRemarks || false),
                                                            rows: results.defense?.physical || [],
                                                        }])}
                                                        className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                                    >
                                                        コピー (スプシ用)
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => doDownload('defense_physical.csv', [{
                                                            headers: withRemarks(HEADERS_DEF_PHYS, calcSettings.showRemarks || false),
                                                            rows: results.defense?.physical || [],
                                                        }])}
                                                        className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                                    >
                                                        CSV出力
                                                    </button>
                                                </div>
                                            </div>
                                            <ResultsTable
                                                headers={withRemarks(HEADERS_DEF_PHYS, calcSettings.showRemarks || false)}
                                                rows={results.defense.physical}
                                            />
                                        </div>
                                        <div>
                                            <div className="flex items-center justify-between mb-4">
                                                <h3 className="text-xl font-bold text-gray-800 px-2 border-l-4 border-slate-400">特殊</h3>
                                                <div className="flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => doCopy([{
                                                            headers: withRemarks(HEADERS_DEF_SPEC, calcSettings.showRemarks || false),
                                                            rows: results.defense?.special || [],
                                                        }])}
                                                        className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                                    >
                                                        コピー (スプシ用)
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => doDownload('defense_special.csv', [{
                                                            headers: withRemarks(HEADERS_DEF_SPEC, calcSettings.showRemarks || false),
                                                            rows: results.defense?.special || [],
                                                        }])}
                                                        className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                                    >
                                                        CSV出力
                                                    </button>
                                                </div>
                                            </div>
                                            <ResultsTable
                                                headers={withRemarks(HEADERS_DEF_SPEC, calcSettings.showRemarks || false)}
                                                rows={results.defense.special}
                                            />
                                        </div>
                                    </div>
                                )}
                                {activeTab === 'offensiveLine' && (
                                    <div>
                                        <div className="flex items-center gap-3 mb-4">
                                            <h3 className="text-xl font-bold text-gray-800 px-2 border-l-4 border-slate-400">火力ライン</h3>
                                            <select
                                                value={offLineSortOrder}
                                                onChange={(e) => setOffLineSortOrder(e.target.value as any)}
                                                className="px-2 py-1 text-sm bg-white border border-slate-200 rounded text-gray-600"
                                            >
                                                <option value="default">デフォルト</option>
                                                <option value="asc">実数値が小さい順</option>
                                                <option value="desc">実数値が大きい順</option>
                                            </select>
                                            <div className="ml-auto flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => doCopy([{
                                                        headers: withRemarks(HEADERS_OFF_LINE, calcSettings.showRemarks || false),
                                                        rows: sortedOffensiveLines || [],
                                                    }])}
                                                    className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                                >
                                                    コピー (スプシ用)
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => doDownload('offensive_line.csv', [{
                                                        headers: withRemarks(HEADERS_OFF_LINE, calcSettings.showRemarks || false),
                                                        rows: sortedOffensiveLines || [],
                                                    }])}
                                                    className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                                >
                                                    CSV出力
                                                </button>
                                            </div>
                                        </div>
                                        <p className="text-sm text-slate-500 mb-4 ml-2">
                                            必要なSP (例: 確1: C32↑ / 確2: A24 / ↑ は性格補正)
                                        </p>
                                        <ResultsTable
                                            headers={withRemarks(HEADERS_OFF_LINE, calcSettings.showRemarks || false)}
                                            rows={sortedOffensiveLines}
                                        />
                                    </div>
                                )}
                                {activeTab === 'defenseLine' && (
                                    <div className="space-y-8">
                                        <div>
                                            <div className="flex items-center gap-3 mb-4">
                                                <h3 className="text-xl font-bold text-gray-800 px-2 border-l-4 border-slate-400">物理ライン</h3>
                                                <select
                                                    value={defLinePhysSortOrder}
                                                    onChange={(e) => setDefLinePhysSortOrder(e.target.value as any)}
                                                    className="px-2 py-1 text-sm bg-white border border-slate-200 rounded text-gray-600"
                                                >
                                                    <option value="default">デフォルト</option>
                                                    <option value="asc">実数値が小さい順</option>
                                                    <option value="desc">実数値が大きい順</option>
                                                </select>
                                                <div className="ml-auto flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => doCopy([{
                                                            headers: withRemarks(HEADERS_DEF_LINE_PHYS, calcSettings.showRemarks || false),
                                                            rows: sortedDefLinePhys || [],
                                                        }])}
                                                        className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                                    >
                                                        コピー (スプシ用)
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => doDownload('defense_line_physical.csv', [{
                                                            headers: withRemarks(HEADERS_DEF_LINE_PHYS, calcSettings.showRemarks || false),
                                                            rows: sortedDefLinePhys || [],
                                                        }])}
                                                        className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                                    >
                                                        CSV出力
                                                    </button>
                                                </div>
                                            </div>
                                            <ResultsTable
                                                headers={withRemarks(HEADERS_DEF_LINE_PHYS, calcSettings.showRemarks || false)}
                                                rows={sortedDefLinePhys}
                                                highlightEfficient
                                            />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3 mb-4">
                                                <h3 className="text-xl font-bold text-gray-800 px-2 border-l-4 border-slate-400">特殊ライン</h3>
                                                <select
                                                    value={defLineSpecSortOrder}
                                                    onChange={(e) => setDefLineSpecSortOrder(e.target.value as any)}
                                                    className="px-2 py-1 text-sm bg-white border border-slate-200 rounded text-gray-600"
                                                >
                                                    <option value="default">デフォルト</option>
                                                    <option value="asc">実数値が小さい順</option>
                                                    <option value="desc">実数値が大きい順</option>
                                                </select>
                                                <div className="ml-auto flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => doCopy([{
                                                            headers: withRemarks(HEADERS_DEF_LINE_SPEC, calcSettings.showRemarks || false),
                                                            rows: sortedDefLineSpec || [],
                                                        }])}
                                                        className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                                    >
                                                        コピー (スプシ用)
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => doDownload('defense_line_special.csv', [{
                                                            headers: withRemarks(HEADERS_DEF_LINE_SPEC, calcSettings.showRemarks || false),
                                                            rows: sortedDefLineSpec || [],
                                                        }])}
                                                        className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50"
                                                    >
                                                        CSV出力
                                                    </button>
                                                </div>
                                            </div>
                                            <ResultsTable
                                                headers={withRemarks(HEADERS_DEF_LINE_SPEC, calcSettings.showRemarks || false)}
                                                rows={sortedDefLineSpec}
                                                highlightEfficient
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                    );
                })()
            }

            {/* Create Box Modal */}
            {createBoxModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setCreateBoxModalOpen(false)}>
                    <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 border border-slate-200" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-slate-900 mb-4">新しい相手チームを作成</h2>
                        <input
                            type="text"
                            value={newBoxName}
                            onChange={(e) => setNewBoxName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleCreateBox()}
                            placeholder="チーム名を入力..."
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 mb-4"
                            autoFocus
                        />
                        {/* Rule picker hidden: only m-a is available right now, so we
                            always create boxes under the m-a rule (default for newBoxRule). */}
                        <p className="text-xs text-slate-500 mb-4">
                            ルール: <span className="font-semibold text-slate-700">m-a</span>（現在m-aルールのみ対応）
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setCreateBoxModalOpen(false)}
                                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors"
                            >
                                キャンセル
                            </button>
                            <button
                                onClick={handleCreateBox}
                                disabled={!newBoxName.trim()}
                                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 rounded-lg transition-colors"
                            >
                                作成
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Rename Box Modal */}
            {renameBoxModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setRenameBoxModalOpen(false)}>
                    <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 border border-slate-200" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-slate-900 mb-4">相手チームの名前を変更</h2>
                        <input
                            type="text"
                            value={newBoxName}
                            onChange={(e) => setNewBoxName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleRenameBox()}
                            placeholder="新しいチーム名を入力..."
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 mb-4"
                            autoFocus
                        />
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setRenameBoxModalOpen(false)}
                                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors"
                            >
                                キャンセル
                            </button>
                            <button
                                onClick={handleRenameBox}
                                disabled={!newBoxName.trim()}
                                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                            >
                                変更
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Import PokePaste Modal */}
            {importModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setImportModalOpen(false)}>
                    <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 border border-slate-200" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-slate-900 mb-4">PokePaste インポート</h2>
                        <p className="text-sm text-slate-500 mb-3">
                            PokePasteを貼り付けてください（日本語・英語対応）
                        </p>
                        <textarea
                            value={importText}
                            onChange={(e) => setImportText(e.target.value)}
                            placeholder={`例:\nIncineroar @ Assault Vest\nAbility: Intimidate\nLevel: 50\nTera Type: Grass\nEVs: 252 HP / 4 Atk / 252 SpD\nAdamant Nature\n- Fake Out\n- Flare Blitz\n- Knock Off\n- Parting Shot`}
                            className="w-full h-64 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 mb-4 resize-none"
                            autoFocus
                        />
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setImportModalOpen(false)}
                                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors"
                            >
                                キャンセル
                            </button>
                            <button
                                onClick={handleImportPokePaste}
                                disabled={!importText.trim()}
                                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-50 disabled:text-gray-500 text-slate-900 rounded-lg transition-colors"
                            >
                                インポート
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Export PokePaste Modal */}
            {exportModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setExportModalOpen(false)}>
                    <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 border border-slate-200" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-slate-900 mb-4">エクスポート結果</h2>
                        <p className="text-sm text-slate-500 mb-3">
                            以下のテキストをコピーしてください（表示されているポケモンのみ）
                        </p>
                        <textarea
                            value={exportText}
                            readOnly
                            className="w-full h-64 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 mb-4 resize-none"
                            onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                        />
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setExportModalOpen(false)}
                                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors"
                            >
                                閉じる
                            </button>
                            <button
                                onClick={() => copyToClipboard(exportText)}
                                className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-slate-900 rounded-lg transition-colors"
                            >
                                📋 クリップボードにコピー
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div >
    );
}
