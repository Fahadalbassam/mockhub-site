export const WELCOME_KEY = "mockhub:welcome"

/** Inline, before first paint: reserve the welcome banner's space so a reload never shifts the dashboard. */
export const WELCOME_SCRIPT = `try{var w=JSON.parse(localStorage.getItem("${WELCOME_KEY}")||"null");if(w&&!w.hidden)document.documentElement.setAttribute("data-welcome","1")}catch(e){}`
