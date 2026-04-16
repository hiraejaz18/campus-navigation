// Add your university floor locations here
// bearing: compass degrees from reference point (0=North, 90=East, 180=South, 270=West)

const locations = {
  basketball_court: {
    label: "Basketball Court",
    bearing: 90,
    keywords: ["basketball", "basketball court", "court", "sports"],
  },
  library: {
    label: "Library",
    bearing: 0,
    keywords: ["library", "lib", "books"],
  },
  cafeteria: {
    label: "Cafeteria",
    bearing: 180,
    keywords: ["cafeteria", "canteen", "food", "cafe"],
  },
  main_gate: {
    label: "Main Gate",
    bearing: 270,
    keywords: ["main gate", "gate", "entrance"],
  },
  girls_washroom: {
    label: "Girls Washroom",
    bearing: 45,
    keywords: ["girls washroom", "girls bathroom", "ladies", "women washroom", "female washroom"],
  },
  boys_washroom: {
    label: "Boys Washroom",
    bearing: 135,
    keywords: ["boys washroom", "boys bathroom", "gents", "men washroom", "male washroom"],
  },
  // Add more locations as needed
};

export function detectDestination(text) {
  const lower = text.toLowerCase();
  for (const [key, loc] of Object.entries(locations)) {
    if (loc.keywords.some((kw) => lower.includes(kw))) {
      return { key, ...loc };
    }
  }
  return null;
}

export default locations;
