// Middleware to persist state to localStorage
export const localStorageMiddleware = (store) => (next) => (action) => {
  const result = next(action);

  // Get the updated state after the action
  const state = store.getState();

  // Persist fits and activeFit to localStorage
  try {
    localStorage.setItem('pdfgui:analysis:fits', JSON.stringify(state.analysis.fits));
    localStorage.setItem('pdfgui:analysis:activeFit', JSON.stringify(state.analysis.activeFit));
  } catch (e) {
    console.warn('Failed to save to localStorage', e);
  }

  return result;
};
