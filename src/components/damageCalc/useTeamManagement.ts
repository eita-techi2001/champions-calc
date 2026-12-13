'use client';

import { t } from '@/core/translator';
import { expandAbilityVariants } from '@/lib/opponentVariants';
import { formatMultipleToPokePaste, parseMultiplePokePaste } from '@/lib/pokepaste';
import { createBox } from '@/lib/storage';
import type { BattleRule, BoxesState, CalculationSettings, PokemonBox, StoredOpponent } from '@/types';
import type { Dispatch, SetStateAction } from 'react';
import { RULE_BOX_MAP } from './constants';

interface Props {
    boxesState: BoxesState | null;
    setBoxesState: Dispatch<SetStateAction<BoxesState | null>>;
    setTargetBoxId: Dispatch<SetStateAction<string>>;
    activeBox: PokemonBox | null;
    setCalcSettings: Dispatch<SetStateAction<CalculationSettings>>;
    newBoxName: string;
    newBoxRule: BattleRule;
    setNewBoxName: Dispatch<SetStateAction<string>>;
    setNewBoxRule: Dispatch<SetStateAction<BattleRule>>;
    setCreateBoxModalOpen: Dispatch<SetStateAction<boolean>>;
    setRenameBoxModalOpen: Dispatch<SetStateAction<boolean>>;
    setSelectedTeamId: Dispatch<SetStateAction<string | null>>;
    setManageScreen: Dispatch<SetStateAction<"list" | "detail">>;
    selectedTeamId: string | null;
    editingBox: PokemonBox | null;
    importText: string;
    setImportText: Dispatch<SetStateAction<string>>;
    setImportModalOpen: Dispatch<SetStateAction<boolean>>;
    editingExcludedIds: string[];
    setExportText: Dispatch<SetStateAction<string>>;
    setExportModalOpen: Dispatch<SetStateAction<boolean>>;
}

/** Team selection, editing and PokePaste transfer operations. */
export function useTeamManagement({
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
}: Props) {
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

    // Team navigation and management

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
        for (const opp of box.opponents) {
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
        // Apply the shared ability-variant expansion used by every opponent source.
        const newOpponents: StoredOpponent[] = [];
        let timestamp = Date.now();
        const editingBoxId = editingBox.id;

        configs.forEach((config) => {
            // Each imported pokemon (and its branched variants) shares one groupId
            // so the list view can collapse them and edit/delete can sync siblings.
            const groupId = `group-import-${timestamp}`;
            const branches = expandAbilityVariants(config);
            branches.forEach((branch, idx) => {
                newOpponents.push({
                    ...branch,
                    id: branches.length > 1
                        ? `${editingBoxId}-custom-${timestamp}-${idx}`
                        : `${editingBoxId}-custom-${timestamp}`,
                    groupId,
                });
            });
            timestamp++; // Increment to avoid ID collisions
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
            lines.push('以下の持ち物はM-Cルール対象外のため、持ち物なしでインポートしました:');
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
        const visibleOpponents = editingBox.opponents
            .filter(o => !editingExcludedIds.includes(o.id ?? ''))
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

    return {
        handleSwitchBox,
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
    };
}
