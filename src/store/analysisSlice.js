import { createSlice } from '@reduxjs/toolkit';

const getInitialFits = () => {
  try {
    const savedFits = localStorage.getItem('pdfgui:analysis:fits');
    return savedFits ? JSON.parse(savedFits) : [];
  } catch (e) {
    console.warn('Failed to load fits from localStorage', e);
    return [];
  }
};

const getInitialActiveFit = () => {
  try {
    const savedActiveFit = localStorage.getItem('pdfgui:analysis:activeFit');
    return savedActiveFit ? JSON.parse(savedActiveFit) : null;
  } catch (e) {
    console.warn('Failed to load active fit from localStorage', e);
    return null;
  }
};

const initialState = {
  fits: getInitialFits(),
  activeFit: getInitialActiveFit(),
};

const analysisSlice = createSlice({
  name: 'analysis',
  initialState,
  reducers: {
    createNewFit: (state) => {
      const getNextFitNumber = () => {
        if (state.fits.length === 0) return 1;

        const existingNumbers = state.fits.map((fit) => fit.id).sort((a, b) => a - b);

        for (let i = 1; i <= existingNumbers.length; i++) {
          if (!existingNumbers.includes(i)) {
            return i;
          }
        }

        return existingNumbers[existingNumbers.length - 1] + 1;
      };

      const nextNumber = getNextFitNumber();
      const newFit = {
        id: nextNumber,
        name: `Fit ${nextNumber}`,
        content: [],
      };
      state.fits.push(newFit);
      state.activeFit = newFit.id;
    },

    closeFit: (state, action) => {
      const fitId = action.payload;
      const newFits = state.fits.filter((fit) => fit.id !== fitId);
      state.fits = newFits;

      if (state.activeFit === fitId && newFits.length > 0) {
        state.activeFit = newFits[0].id;
      } else if (newFits.length === 0) {
        state.activeFit = null;
      }

      // Clean up any persisted per-fit data
      try {
        localStorage.removeItem(`pdfgui:fit:${fitId}:datasetConfig`);
        localStorage.removeItem(`pdfgui:fit:${fitId}:phaseConfig`);
      } catch (e) {
        // ignore
      }
    },

    setActiveFit: (state, action) => {
      state.activeFit = action.payload;
    },

    updateFitContent: (state, action) => {
      const { fitId, content } = action.payload;
      const fit = state.fits.find((fit) => fit.id === fitId);
      if (fit) {
        fit.content = content;
      }
    },
  },
});

export const { createNewFit, closeFit, setActiveFit, updateFitContent } = analysisSlice.actions;

export default analysisSlice.reducer;
