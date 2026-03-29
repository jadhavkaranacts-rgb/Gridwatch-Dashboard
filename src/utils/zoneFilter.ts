export const applyZoneFilter = (user: any, baseQuery: string) => {
  if (user.role === 'operator') {
    return {
      text: baseQuery + ' WHERE s.zone_id = $1',
      values: [user.zone_id]
    };
  }

  return {
    text: baseQuery,
    values: []
  };
};