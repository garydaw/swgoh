import runSQL from "./database.js";
import auth from "./auth.js";

let players = {};

players.getGuildMembers = async (ally_code) => {

    
    let sql = "";
    sql += "SELECT p.ally_code, p.ally_name, p.access, p.discord_id, p.character_galactic_power + p.ship_galactic_power as gp ";
    sql += "FROM player p ";
    sql += "WHERE p.guild_id = ( SELECT guild_id FROM player WHERE ally_code = ?) ";

    const rows= await runSQL(sql, [ally_code]);

    return rows;
}

players.getLastUpdated = async (ally_code) => {

    
    let sql = "";
    sql += "SELECT p.refreshed ";
    sql += "FROM player p ";
    sql += "WHERE p.ally_code = ? ";
    sql += "ORDER BY p.ally_name ";

    const rows= await runSQL(sql, [ally_code]);

    return rows[0].refreshed;
}

players.getPlayerGuild = async (ally_code) => {

    let sql = "";
    sql += "SELECT p.guild_id ";
    sql += "FROM player p ";
    sql += "WHERE ally_code = ? ";

    const rows= await runSQL(sql, [ally_code]);

    return rows[0].guild_id;
}


players.playerExists = async (ally_code) => {

    let sql = "";
    sql += "SELECT p.ally_code ";
    sql += "FROM player p ";
    sql += "WHERE ally_code = ? ";

    const rows= await runSQL(sql, [ally_code]);

    return rows.length === 1;
}

players.update = async (user_response) => {

    
    const ally_code = user_response.data.ally_code;
    
    let sql = "";
    sql += "UPDATE player SET ";
    sql += "ally_name = ?, ";
    sql += "character_galactic_power = ?, ";
    sql += "ship_galactic_power = ?, ";
    sql += "guild_id = ?, ";
    sql += "guild_name = ?, ";
    sql += "player_id = ?, ";
    sql += "refreshed = Now() ";
    sql += "WHERE ally_code = ?"

    await runSQL(sql, [user_response.data.name, user_response.data.character_galactic_power, user_response.data.ship_galactic_power, 
                user_response.data.guild_id, user_response.data.guild_name, user_response.data.player_id, ally_code]);

    //delete all mods
    await runSQL("DELETE FROM player_mod WHERE ally_code  = ?", [ally_code]);
    
    //add player units
    for(var u = 0; u < user_response.units.length; u++){
        await players.addUnit(ally_code, user_response.units[u]);
        for(var m = 0; m < user_response.units[u].mods.length; m++){
            await players.addMod(ally_code, user_response.units[u].base_id, user_response.units[u].mods[m]);
        }
    }

}

players.addMod = async (ally_code, base_id, mod_data) => {

    if(!("secondary_stats" in mod_data)){
        mod_data.secondary_stats = [];
    }

    while(mod_data.secondary_stats.length < 4)
        mod_data.secondary_stats.push({"name":"","display_value":""});

    //insert or update

    let sql = "INSERT INTO player_mod (id, ";
    sql += "ally_code, base_id, level, tier, rarity, slot_id, group_set_id, ";
    sql += "primary_stat, primary_stat_value, secondary_stat_1, secondary_stat_1_value, secondary_stat_2, secondary_stat_2_value, ";
    sql += "secondary_stat_3, secondary_stat_3_value, secondary_stat_4, secondary_stat_4_value) ";
    sql += "VALUES (?, ";
    sql += "?, ?, ?, ?, ?, ?, ?, ";
    sql += "?, ?, ?, ?, ?, ?, ";
    sql += "?, ?, ?, ?) ";
    
    
    await runSQL(sql, [ mod_data.id,
        ally_code, base_id, mod_data.level, mod_data.tier, mod_data.rarity, mod_data.slot, mod_data.set,
        mod_data.primary_stat.name, mod_data.primary_stat.display_value, mod_data.secondary_stats[0].name, mod_data.secondary_stats[0].display_value, mod_data.secondary_stats[1].name, mod_data.secondary_stats[1].display_value,
        mod_data.secondary_stats[2].name, mod_data.secondary_stats[2].display_value, mod_data.secondary_stats[3].name, mod_data.secondary_stats[3].display_value]);
    
    
}

players.addUnit = async (ally_code, unit_data) => {

    //insert or update
    let sql = "INSERT INTO player_unit (ally_code, base_id, gear_level, gear_level_plus, gear_level_flags, level, power, rarity, ";
    sql += "zeta_abilities, omicron_abilities, relic_tier, has_ultimate, is_galactic_legend) ";
    sql += "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ";
    sql += "ON DUPLICATE KEY UPDATE ";
    sql += "gear_level = ?, ";
    sql += "gear_level_plus = ?, ";
    sql += "gear_level_flags = ?, ";
    sql += "level = ?, ";
    sql += "power = ?, ";
    sql += "rarity = ?, ";
    sql += "zeta_abilities = ?, ";
    sql += "omicron_abilities = ?, ";
    sql += "relic_tier = ?, ";
    sql += "has_ultimate = ?, ";
    sql += "is_galactic_legend = ? ";

    await runSQL(sql, [ally_code, unit_data.base_id,
        unit_data.gear_level, unit_data.gear_level_plus, unit_data.gear_level_flags, unit_data.level, unit_data.power, unit_data.rarity,
        unit_data.zeta_abilities.join(","), unit_data.omicron_abilities.join(","), unit_data.relic_tier, unit_data.has_ultimate, unit_data.is_galactic_legend, 
        unit_data.gear_level, unit_data.gear_level_plus, unit_data.gear_level_flags, unit_data.level, unit_data.power, unit_data.rarity,
        unit_data.zeta_abilities.join(","), unit_data.omicron_abilities.join(","), unit_data.relic_tier, unit_data.has_ultimate, unit_data.is_galactic_legend]);
}

players.zeroEraUnits = async (guildId) => {

    let sql = "UPDATE player_unit pu ";
    sql += "INNER JOIN player p ";
    sql += "ON pu.ally_code = p.ally_code ";
    sql += "INNER JOIN unit u ";
    sql += "ON pu.base_id = u.base_id ";
    sql += "SET pu.power = 0 ";
    sql += "WHERE p.guild_id = ? ";
    sql += "AND u.current_era = 1 ";

    await runSQL(sql, [guildId]);

}

players.add = async (ally_code) => {

    let sql = "";
    sql += "INSERT INTO player (ally_code) ";
    sql += "VALUES (?) ";

    await runSQL(sql, [ally_code]);

    await auth.changePassword(ally_code, ally_code);
}

players.playersToRemove = async (player_ids, guild_id) => {

    let sql = "SELECT ally_code, ally_name FROM player WHERE player_id NOT IN (?) AND guild_id = ?";

    return await runSQL(sql, [player_ids, guild_id]);
}

players.delete = async (ally_code) => {
    
    let sql = "DELETE FROM player_mod WHERE ally_code = ?";

    await runSQL(sql, [ally_code]);
    
    sql = "DELETE FROM tw_wall_team WHERE ally_code = ?";

    await runSQL(sql, [ally_code]);

    sql = "UPDATE rote_operation SET ally_code = NULL WHERE ally_code = ?"
    
    await runSQL(sql, [ally_code]);
    
    sql = "DELETE FROM player_unit WHERE ally_code = ?";

    await runSQL(sql, [ally_code]);
    
    sql = "DELETE FROM player WHERE ally_code = ?";

    await runSQL(sql, [ally_code]);
}

players.getGuildGP = async (ally_code) => {

    let sql = "";
    sql += "SELECT SUM(p.character_galactic_power + p.ship_galactic_power) as guild_gp ";
    sql += "FROM player p ";
    sql += "WHERE p.guild_id = ( SELECT guild_id FROM player WHERE ally_code = ?) ";

    const rows= await runSQL(sql, [ally_code]);

    return rows[0].guild_gp;
}

players.getPlayerByDiscordId = async (discord_id) => {

    let sql = "";
    sql += "SELECT p.ally_code, p.ally_name ";
    sql += "FROM player p ";
    sql += "WHERE p.discord_id = ? ";

    const rows = await runSQL(sql, [discord_id]);

    return rows.length > 0 ? rows[0] : null;
}

players.getPlayersByDisplayName = async (display_name) => {

    let sql = "";
    sql += "SELECT p.ally_code, p.ally_name ";
    sql += "FROM player p ";
    sql += "WHERE p.ally_name LIKE ? ";

    const rows = await runSQL(sql, [`%${display_name}%`]);

    return rows;
}

players.getPlayerByAllyCode = async (ally_code) => {

    let sql = "";
    sql += "SELECT p.ally_code, p.ally_name ";
    sql += "FROM player p ";
    sql += "WHERE p.ally_code = ? ";

    const rows = await runSQL(sql, [ally_code]);

    return rows.length > 0 ? rows[0] : null;
}

players.linkDiscordIdToPlayer = async (discord_id, ally_code) => {

    let sql = "";
    sql += "UPDATE player SET discord_id = ? ";
    sql += "WHERE ally_code = ? ";

    await runSQL(sql, [discord_id, ally_code]);
}

export default players;