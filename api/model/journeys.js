import runSQL from "./database.js";

let journeys = {};

journeys.get = async () => {

    let sql = "SELECT u.base_id, IFNULL(jg.guide, 'No guide available') AS guide, u.character_name, u.unit_image, ";
    sql += "  '' AS zeta_abilities, '' AS omicron_abilities ";
    sql += "FROM unit u ";
    sql += "LEFT OUTER JOIN journey_guide jg ";
    sql += " ON jg.base_id = u.base_id ";
    sql += "WHERE IFNULL(jg.is_current,1) = 1 "
    sql += "ORDER BY u.character_name";

    const guides = await runSQL(sql, []);
    
    return guides;
}

journeys.set = async (data) => {

    let sql = "UPDATE journey_guide SET is_current = 0 WHERE base_id = ?";

    await runSQL(sql, [data.base_id]);
    
    sql = "INSERT INTO journey_guide (base_id, list_order, guide) VALUES (?, 1, ?)";

    await runSQL(sql, [data.base_id, data.guide]);

    return;
}

journeys.getAvailable = async (index = 0) => {

    let sql = `
        SELECT COUNT(DISTINCT u.base_id) AS total
        FROM unit u
        INNER JOIN journey_guide jg
            ON jg.base_id = u.base_id
        WHERE IFNULL(jg.is_current, 1) = 1
        AND jg.guide IS NOT NULL
    `;

    const [{ total }] = await runSQL(sql, []);

    sql = `
        SELECT DISTINCT u.base_id, u.character_name
        FROM unit u
        INNER JOIN journey_guide jg
            ON jg.base_id = u.base_id
        WHERE IFNULL(jg.is_current, 1) = 1
        AND jg.guide IS NOT NULL
        ORDER BY u.character_name
        LIMIT 24 OFFSET ?
    `;

    const guides = await runSQL(sql, [index * 24]);

    // Add Other if there are more guides available
    if (total > (index + 1) * 24) {
        guides.push({
            base_id: `OTHER_${index + 1}`,
            character_name: 'Other'
        });
    }

    return guides;
};

journeys.getGuide = async (base_id) => {

    let sql = "SELECT u.base_id, jg.guide, u.character_name ";
    sql += "FROM unit u ";
    sql += "INNER JOIN journey_guide jg ";
    sql += " ON jg.base_id = u.base_id ";
    sql += "WHERE jg.is_current = 1 ";
    sql += "AND u.base_id = ?";

    const guide = await runSQL(sql, [base_id]);
    
    return guide[0];
}

export default journeys;