// Dependency-free helpers shared by auth code and UI.
export const normEmail=e=>String(e||'').trim().toLowerCase();
export const DEFAULT_BUDGETS={'Food & Dining':12000,Transportation:5000,Shopping:8000,Entertainment:3000,'Bills & Utilities':25000,Other:2000};
// The old localStorage version started every browser with this sample opening balance; it is never imported as real money.
export const DEMO_OPEN=50000;
