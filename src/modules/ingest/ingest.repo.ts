export const insertReadingsWithTx = async (tx: any, readings: any[]) => {
  const values: any[] = [];
  const placeholders: string[] = [];

  readings.forEach((r, index) => {
    const baseIndex = index * 6;

    placeholders.push(
      `($${baseIndex + 1}, $${baseIndex + 2}, $${baseIndex + 3}, $${baseIndex + 4}, $${baseIndex + 5}, $${baseIndex + 6})`
    );

    values.push(
      r.sensor_id,
      r.timestamp,
      r.voltage,
      r.current,
      r.temperature,
      r.status_code
    );
  });

  const sql = `
    INSERT INTO readings 
    (sensor_id, timestamp, voltage, current, temperature, status_code)
    VALUES ${placeholders.join(', ')}
    RETURNING *
  `;

  // ✅ RETURN THIS
  return tx.query(sql, values);
};
