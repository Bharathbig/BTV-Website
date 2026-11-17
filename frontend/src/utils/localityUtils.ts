import { Locality } from '@/types';

export const STATE_ORDER = ['Andhra Pradesh', 'Telangana', 'National', 'International'];

export function getStateDisplayName(state: string): string {
  switch (state) {
    case 'Andhra Pradesh':
      return 'ఆంధ్రప్రదేశ్ (Andhra Pradesh)';
    case 'Telangana':
      return 'తెలంగాణ (Telangana)';
    case 'National':
      return 'జాతీయ వార్తలు (National - Other States)';
    case 'International':
      return 'అంతర్జాతీయ వార్తలు (International - Global)';
    default:
      return state;
  }
}

export function groupLocalitiesByState(localities: Locality[] | undefined): Record<string, Locality[]> {
  if (!localities || localities.length === 0) return {};

  const groups: Record<string, Locality[]> = {};
  for (const s of STATE_ORDER) {
    groups[s] = [];
  }

  for (const loc of localities) {
    const key = loc.state || 'Other';
    if (!groups[key]) groups[key] = [];
    groups[key].push(loc);
  }

  // Remove empty groups to avoid blank optgroups
  const result: Record<string, Locality[]> = {};
  for (const [key, list] of Object.entries(groups)) {
    if (list.length > 0) {
      result[key] = list;
    }
  }

  return result;
}
