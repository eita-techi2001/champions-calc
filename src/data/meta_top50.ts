import { MetaPokemonVariant, PokemonStats } from '../types';

// Pokemon Champions シーズンM-6 / レギュレーションM-C / ダブル 使用率TOP50。
// 出典: https://www.pokemon-zone.com/champions/ranked-seasons/doubles/
// 取得日: 2026-09-25（サイト更新日も同日） / Lv50
// 各順位の技・持ち物・性格・SP配分は、掲載された採用率1位を採用する。
// メガ可能種は、最上位メガストーンの所持率が70%以上なら対応メガ形態のみ、
// 70%未満なら通常形態と対応メガ形態を両方登録する。

type SpTuple = [hp: number, atk: number, def: number, spa: number, spd: number, spe: number];

function mcSet(
    rank: number,
    species: string,
    item: string,
    nature: string,
    ability: string,
    sp: SpTuple,
    moves: string[],
    details: string,
): MetaPokemonVariant {
    const [hp, atk, def, spa, spd, spe] = sp;
    const evs: PokemonStats = { hp, atk, def, spa, spd, spe };
    return { species, item, nature, ability, evs, moves, remarks: `M-Cダブル #${rank} / ${details}` };
}

export const MetaTop50: MetaPokemonVariant[] = [
    mcSet(1, 'Rillaboom', 'Miracle Seed', 'Adamant', 'Grassy Surge', [32, 32, 0, 0, 0, 2], ['Grassy Glide', 'Fake Out', 'Wood Hammer', 'High Horsepower'], '道具56.8% / 性格84.9% / 配分10.7%'),
    mcSet(2, 'Sneasler', 'White Herb', 'Adamant', 'Unburden', [2, 32, 0, 0, 0, 32], ['Close Combat', 'Dire Claw', 'Protect', 'Fake Out'], '道具29.2% / 性格63.0% / 配分46.6%'),
    mcSet(3, 'Salamence-Mega', 'Salamencite', 'Timid', 'Aerilate', [2, 0, 0, 32, 0, 32], ['Protect', 'Hyper Voice', 'Tailwind', 'Draco Meteor'], 'Salamencite 98.0%（70%以上・メガのみ） / 性格50.5% / 配分43.8%'),
    mcSet(4, 'Incineroar', 'Sitrus Berry', 'Careful', 'Intimidate', [32, 0, 14, 0, 20, 0], ['Fake Out', 'Flare Blitz', 'Parting Shot', 'Darkest Lariat'], '道具64.4% / 性格37.7% / 配分9.2%'),
    mcSet(5, 'Indeedee-F', 'Colbur Berry', 'Relaxed', 'Psychic Surge', [32, 0, 32, 0, 2, 0], ['Follow Me', 'Trick Room', 'Helping Hand', 'Psychic'], '道具27.9% / 性格43.5% / 配分53.3%'),
    mcSet(6, 'Kingambit', 'Chople Berry', 'Adamant', 'Defiant', [32, 32, 0, 0, 2, 0], ['Kowtow Cleave', 'Sucker Punch', 'Iron Head', 'Protect'], '道具43.2% / 性格81.6% / 配分19.6%'),
    mcSet(7, 'Basculegion', 'Choice Scarf', 'Adamant', 'Adaptability', [2, 32, 0, 0, 0, 32], ['Last Respects', 'Wave Crash', 'Aqua Jet', 'Protect'], '道具45.5% / 性格54.0% / 配分37.4%'),
    mcSet(8, 'Golisopod-Mega', 'Golisopite', 'Adamant', 'Tough Claws', [32, 32, 0, 0, 2, 0], ['Leech Life', 'Iron Head', 'Protect', 'Swords Dance'], 'Golisopite 98.5%（70%以上・メガのみ） / 性格59.6% / 配分44.1%'),

    // Garchompite Z 45.0%: 70%未満なので通常＋メガZ。
    mcSet(9, 'Garchomp', 'Life Orb', 'Modest', 'Rough Skin', [2, 32, 0, 0, 0, 32], ['Protect', 'Rock Slide', 'Dragon Claw', 'Earthquake'], '通常 / Garchompite Z 45.0%（70%未満） / 非メガ道具27.0% / 性格34.2% / 配分25.0%'),
    mcSet(9, 'Garchomp-Mega-Z', 'Garchompite Z', 'Modest', 'Levitate', [2, 32, 0, 0, 0, 32], ['Protect', 'Rock Slide', 'Dragon Claw', 'Earthquake'], 'メガZ / Garchompite Z 45.0%（70%未満） / 性格34.2% / 配分25.0%'),

    mcSet(10, 'Gholdengo', 'Life Orb', 'Modest', 'Good as Gold', [2, 0, 0, 32, 0, 32], ['Make It Rain', 'Shadow Ball', 'Protect', 'Nasty Plot'], '道具77.4% / 性格63.6% / 配分22.7%'),
    mcSet(11, 'Pelipper', 'Focus Sash', 'Modest', 'Drizzle', [2, 0, 0, 32, 0, 32], ['Hurricane', 'Weather Ball', 'Tailwind', 'Wide Guard'], '道具47.5% / 性格56.7% / 配分30.2%'),
    mcSet(12, 'Archaludon', 'Leftovers', 'Modest', 'Stamina', [32, 0, 0, 1, 29, 4], ['Electro Shot', 'Protect', 'Flash Cannon', 'Dragon Pulse'], '道具87.0% / 性格51.9% / 配分4.7%'),
    mcSet(13, 'Milotic', 'Leftovers', 'Modest', 'Competitive', [32, 0, 32, 0, 2, 0], ['Protect', 'Scald', 'Ice Beam', 'Icy Wind'], '道具63.6% / 性格34.4% / 配分8.6%'),
    mcSet(14, 'Farigiraf', 'Sitrus Berry', 'Bold', 'Armor Tail', [27, 0, 20, 0, 19, 0], ['Trick Room', 'Helping Hand', 'Psychic', 'Protect'], '道具59.6% / 性格35.6% / 配分7.8%'),
    mcSet(15, 'Charizard-Mega-Y', 'Charizardite Y', 'Modest', 'Drought', [2, 0, 0, 32, 0, 32], ['Protect', 'Heat Wave', 'Weather Ball', 'Solar Beam'], 'Charizardite Y 93.6%（70%以上・メガYのみ） / 性格60.2% / 配分28.4%'),
    mcSet(16, 'Raichu-Mega-Y', 'Raichunite Y', 'Timid', 'Surge Surfer', [2, 0, 0, 32, 0, 32], ['Protect', 'Zap Cannon', 'Focus Blast', 'Fake Out'], 'Raichunite Y 83.4%（70%以上・メガYのみ） / 性格83.3% / 配分20.9%'),
    mcSet(17, 'Gardevoir-Mega', 'Gardevoirite', 'Modest', 'Pixilate', [2, 0, 0, 32, 0, 32], ['Hyper Voice', 'Protect', 'Expanding Force', 'Trick Room'], 'Gardevoirite 97.1%（70%以上・メガのみ） / 性格76.6% / 配分19.8%'),
    mcSet(18, 'Arcanine-Hisui', 'Focus Sash', 'Jolly', 'Rock Head', [2, 32, 0, 0, 0, 32], ['Flare Blitz', 'Head Smash', 'Protect', 'Extreme Speed'], '道具90.7% / 性格78.6% / 配分66.8%'),
    mcSet(19, 'Sylveon', 'Fairy Feather', 'Modest', 'Pixilate', [32, 0, 2, 32, 0, 0], ['Hyper Voice', 'Hyper Beam', 'Quick Attack', 'Detect'], '道具86.8% / 性格80.9% / 配分11.2%'),
    mcSet(20, 'Tyranitar-Mega', 'Tyranitarite', 'Adamant', 'Sand Stream', [2, 32, 0, 0, 0, 32], ['Rock Slide', 'Knock Off', 'Protect', 'Low Kick'], 'Tyranitarite 70.3%（70%以上・メガのみ） / 性格49.9% / 配分19.2%'),
    mcSet(21, 'Whimsicott', 'Focus Sash', 'Timid', 'Prankster', [2, 0, 0, 32, 0, 32], ['Tailwind', 'Moonblast', 'Encore', 'Protect'], '道具77.2% / 性格72.3% / 配分52.5%'),
    mcSet(22, 'Armarouge', 'Life Orb', 'Modest', 'Flash Fire', [32, 0, 0, 32, 2, 0], ['Expanding Force', 'Armor Cannon', 'Protect', 'Trick Room'], '道具50.5% / 性格54.9% / 配分20.7%'),
    mcSet(23, 'Staraptor-Mega', 'Staraptite', 'Jolly', 'Intimidate', [2, 32, 0, 0, 0, 32], ['Close Combat', 'Protect', 'Brave Bird', 'Tailwind'], 'Staraptite 82.6%（70%以上・メガのみ） / 性格81.8% / 配分14.9%'),
    mcSet(24, 'Metagross-Mega', 'Metagrossite', 'Adamant', 'Tough Claws', [2, 32, 0, 0, 0, 32], ['Psychic Fangs', 'Protect', 'Steel Roller', 'Iron Head'], 'Metagrossite 90.5%（70%以上・メガのみ） / 性格50.1% / 配分24.4%'),
    mcSet(25, 'Sinistcha', 'Sitrus Berry', 'Bold', 'Hospitality', [32, 0, 14, 0, 20, 0], ['Matcha Gotcha', 'Rage Powder', 'Trick Room', 'Protect'], '道具29.9% / 性格43.5% / 配分17.1%'),
    mcSet(26, 'Torkoal', 'Charcoal', 'Quiet', 'Drought', [32, 0, 0, 32, 2, 0], ['Eruption', 'Protect', 'Weather Ball', 'Earth Power'], '道具84.6% / 性格86.9% / 配分47.1%'),
    mcSet(27, 'Indeedee', 'Choice Scarf', 'Modest', 'Psychic Surge', [2, 0, 0, 32, 0, 32], ['Expanding Force', 'Mystical Fire', 'Trick', 'Protect'], '道具60.5% / 性格58.8% / 配分52.6%'),

    // Excadrite 1.0%: 70%未満なので通常＋メガ。
    mcSet(28, 'Excadrill', 'Focus Sash', 'Adamant', 'Sand Rush', [2, 32, 0, 0, 0, 32], ['Iron Head', 'Protect', 'Rock Slide', 'High Horsepower'], '通常 / Excadrite 1.0%（70%未満） / 非メガ道具85.1% / 性格68.9% / 配分58.8%'),
    mcSet(28, 'Excadrill-Mega', 'Excadrite', 'Adamant', 'Sand Rush', [2, 32, 0, 0, 0, 32], ['Iron Head', 'Protect', 'Rock Slide', 'High Horsepower'], 'メガ / Excadrite 1.0%（70%未満） / 性格68.9% / 配分58.8%'),

    mcSet(29, 'Floette-Mega', 'Floettite', 'Modest', 'Fairy Aura', [2, 0, 0, 32, 0, 32], ['Protect', 'Dazzling Gleam', 'Moonblast', 'Calm Mind'], 'Floettite 98.5%（70%以上・メガのみ） / 性格67.0% / 配分18.5%'),
    mcSet(30, 'Volcarona', 'Grassy Seed', 'Modest', 'Flame Body', [32, 0, 32, 0, 2, 0], ['Protect', 'Quiver Dance', 'Heat Wave', 'Rage Powder'], '道具42.1% / 性格46.7% / 配分10.3%'),
    mcSet(31, 'Politoed', 'Sitrus Berry', 'Calm', 'Drizzle', [32, 0, 2, 32, 0, 0], ['Protect', 'Weather Ball', 'Ice Beam', 'Perish Song'], '道具50.3% / 性格40.2% / 配分17.0%'),
    mcSet(32, 'Lucario-Mega-Z', 'Lucarionite Z', 'Modest', 'Aura Guard', [2, 0, 0, 32, 0, 32], ['Aura Sphere', 'Flash Cannon', 'Detect', 'Protect'], 'Lucarionite Z 93.7%（70%以上・メガZのみ） / 性格47.4% / 配分33.2%'),
    mcSet(33, 'Grimmsnarl', 'Light Clay', 'Careful', 'Prankster', [32, 0, 19, 0, 15, 0], ['Light Screen', 'Reflect', 'Parting Shot', 'Spirit Break'], '道具89.7% / 性格50.9% / 配分21.1%'),
    mcSet(34, 'Swampert-Mega', 'Swampertite', 'Adamant', 'Swift Swim', [2, 32, 0, 0, 0, 32], ['Protect', 'Wave Crash', 'Ice Punch', 'Earthquake'], 'Swampertite 90.7%（70%以上・メガのみ） / 性格84.7% / 配分29.6%'),
    mcSet(35, 'Froslass-Mega', 'Froslassite', 'Timid', 'Snow Cloak', [2, 0, 0, 32, 0, 32], ['Blizzard', 'Protect', 'Shadow Ball', 'Aurora Veil'], 'Froslassite 99.1%（70%以上・メガのみ） / 性格75.0% / 配分30.1%'),
    mcSet(36, 'Baxcalibur-Mega', 'Baxcalibrite', 'Adamant', 'Thermal Exchange', [2, 32, 0, 0, 0, 32], ['Glaive Rush', 'Protect', 'Ice Shard', 'Icicle Crash'], 'Baxcalibrite 77.1%（70%以上・メガのみ） / 性格80.6% / 配分11.5%'),
    mcSet(37, 'Gengar-Mega', 'Gengarite', 'Modest', 'Shadow Tag', [2, 0, 0, 32, 0, 32], ['Shadow Ball', 'Protect', 'Sludge Bomb', 'Perish Song'], 'Gengarite 89.6%（70%以上・メガのみ） / 性格49.5% / 配分19.5%'),
    mcSet(38, 'Ninetales-Alola', 'Light Clay', 'Timid', 'Snow Warning', [2, 0, 0, 32, 0, 32], ['Blizzard', 'Aurora Veil', 'Protect', 'Freeze-Dry'], '道具43.4% / 性格79.9% / 配分31.3%'),

    // Dragoninite 69.2%: 70%未満なので通常＋メガ。
    mcSet(39, 'Dragonite', 'Life Orb', 'Modest', 'Multiscale', [2, 0, 0, 32, 0, 32], ['Protect', 'Dragon Pulse', 'Heat Wave', 'Extreme Speed'], '通常 / Dragoninite 69.2%（70%未満） / 非メガ道具12.0% / 性格62.8% / 配分38.8%'),
    mcSet(39, 'Dragonite-Mega', 'Dragoninite', 'Modest', 'Inner Focus', [2, 0, 0, 32, 0, 32], ['Protect', 'Dragon Pulse', 'Heat Wave', 'Extreme Speed'], 'メガ / Dragoninite 69.2%（70%未満） / 性格62.8% / 配分38.8%'),

    // Glimmoranite 48.9%: 70%未満なので通常＋メガ。
    mcSet(40, 'Glimmora', 'Focus Sash', 'Modest', 'Toxic Debris', [2, 0, 0, 32, 0, 32], ['Power Gem', 'Spiky Shield', 'Earth Power', 'Sludge Bomb'], '通常 / Glimmoranite 48.9%（70%未満） / 非メガ道具39.6% / 性格49.7% / 配分45.3%'),
    mcSet(40, 'Glimmora-Mega', 'Glimmoranite', 'Modest', 'Toxic Debris', [2, 0, 0, 32, 0, 32], ['Power Gem', 'Spiky Shield', 'Earth Power', 'Sludge Bomb'], 'メガ / Glimmoranite 48.9%（70%未満） / 性格49.7% / 配分45.3%'),

    // Aerodactylite 37.5%: 70%未満なので通常＋メガ。
    mcSet(41, 'Aerodactyl', 'Focus Sash', 'Jolly', 'Unnerve', [2, 32, 0, 0, 0, 32], ['Rock Slide', 'Tailwind', 'Dual Wingbeat', 'Wide Guard'], '通常 / Aerodactylite 37.5%（70%未満） / 非メガ道具46.8% / 性格83.6% / 配分48.8%'),
    mcSet(41, 'Aerodactyl-Mega', 'Aerodactylite', 'Jolly', 'Tough Claws', [2, 32, 0, 0, 0, 32], ['Rock Slide', 'Tailwind', 'Dual Wingbeat', 'Wide Guard'], 'メガ / Aerodactylite 37.5%（70%未満） / 性格83.6% / 配分48.8%'),

    // Venusaurite 16.9%: 70%未満なので通常＋メガ。
    mcSet(42, 'Venusaur', 'Focus Sash', 'Modest', 'Chlorophyll', [2, 0, 0, 32, 0, 32], ['Sludge Bomb', 'Protect', 'Sleep Powder', 'Earth Power'], '通常 / Venusaurite 16.9%（70%未満） / 非メガ道具39.0% / 性格79.0% / 配分38.6%'),
    mcSet(42, 'Venusaur-Mega', 'Venusaurite', 'Modest', 'Thick Fat', [2, 0, 0, 32, 0, 32], ['Sludge Bomb', 'Protect', 'Sleep Powder', 'Earth Power'], 'メガ / Venusaurite 16.9%（70%未満） / 性格79.0% / 配分38.6%'),

    mcSet(43, 'Pawmot', 'Focus Sash', 'Jolly', 'Iron Fist', [2, 32, 0, 0, 0, 32], ['Double Shock', 'Close Combat', 'Revival Blessing', 'Fake Out'], '道具79.9% / 性格66.5% / 配分71.5%'),
    mcSet(44, 'Primarina', 'Life Orb', 'Modest', 'Liquid Voice', [32, 0, 2, 32, 0, 0], ['Hyper Voice', 'Protect', 'Moonblast', 'Calm Mind'], '道具29.5% / 性格66.0% / 配分16.8%'),

    // Sablenite は持ち物上位5件外（5位3.8%以下）: 70%未満なので通常＋メガ。
    mcSet(45, 'Sableye', 'Light Clay', 'Careful', 'Prankster', [32, 0, 9, 0, 25, 0], ['Light Screen', 'Rain Dance', 'Reflect', 'Encore'], '通常 / Sableniteは上位5件外（70%未満） / 非メガ道具41.2% / 性格33.5% / 配分21.6%'),
    mcSet(45, 'Sableye-Mega', 'Sablenite', 'Careful', 'Magic Bounce', [32, 0, 9, 0, 25, 0], ['Light Screen', 'Rain Dance', 'Reflect', 'Encore'], 'メガ / Sableniteは上位5件外（70%未満） / 性格33.5% / 配分21.6%'),

    mcSet(46, 'Blastoise-Mega', 'Blastoisinite', 'Modest', 'Mega Launcher', [32, 0, 2, 32, 0, 0], ['Water Spout', 'Dark Pulse', 'Protect', 'Shell Smash'], 'Blastoisinite 90.8%（70%以上・メガのみ） / 性格70.3% / 配分18.1%'),
    mcSet(47, 'Hatterene', 'Life Orb', 'Quiet', 'Magic Bounce', [32, 0, 2, 32, 0, 0], ['Dazzling Gleam', 'Trick Room', 'Expanding Force', 'Protect'], '道具65.7% / 性格82.7% / 配分42.6%'),
    mcSet(48, 'Delphox-Mega', 'Delphoxite', 'Timid', 'Blaze', [2, 0, 0, 32, 0, 32], ['Heat Wave', 'Protect', 'Psychic', 'Nasty Plot'], 'Delphoxite 84.4%（70%以上・メガのみ） / 性格77.0% / 配分32.1%'),
    mcSet(49, 'Corviknight', 'Psychic Seed', 'Careful', 'Mirror Armor', [32, 0, 2, 0, 32, 0], ['Brave Bird', 'Roost', 'Bulk Up', 'Power Trip'], '道具46.6% / 性格52.5% / 配分12.9%'),
    mcSet(50, 'Annihilape', 'Choice Scarf', 'Adamant', 'Defiant', [2, 32, 0, 0, 0, 32], ['Rage Fist', 'Protect', 'Drain Punch', 'Close Combat'], '道具34.3% / 性格56.8% / 配分30.5%'),
];
