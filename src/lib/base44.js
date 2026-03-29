// Base44 SDK using real API

const fetchAPI = async (endpoint, method = "GET", body = null) => {
  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
    },
  };
  if (body) {
    options.body = JSON.stringify(body);
  }
  const response = await fetch(`/api/${endpoint}`, options);
  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }
  return response.json();
};

export const base44 = {
  configs: {
    getAll: () => fetchAPI("configs"),
    update: (key, value) => fetchAPI("configs", "POST", { key, value }),
  },
  bells: {
    getAll: () => fetchAPI("bells"),
    create: (bell) => fetchAPI("bells", "POST", bell),
    update: (id, updates) => fetchAPI(`bells/${id}`, "PUT", updates),
    delete: (id) => fetchAPI(`bells/${id}`, "DELETE"),
  },
  holidays: {
    getAll: () => fetchAPI("holidays"),
    create: (holiday) => fetchAPI("holidays", "POST", holiday),
    delete: (id) => fetchAPI(`holidays/${id}`, "DELETE"),
  },
  logs: {
    getAll: () => fetchAPI("logs"),
    create: (log) => fetchAPI("logs", "POST", log),
    clearAll: () => fetchAPI("logs", "DELETE"),
    deleteOld: () => fetchAPI("logs/old", "DELETE"),
  },
  system: {
    ringNow: (duration) => fetchAPI("system/ring", "POST", { duration }),
  }
};
