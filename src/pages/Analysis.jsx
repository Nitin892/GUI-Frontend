import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import InsertPopup from "../components/InsertPopup";
import { createNewFit, closeFit, setActiveFit, updateFitContent } from "../store/analysisSlice";
import ActionButtons from "../components/ActionButtons";
import DataTable from "../components/DataTable";
import DataSetConfiguration from "../components/DataSetConfiguration";
import PhaseConfiguration from "../components/PhaseConfiguration";
import Button from "../components/ui/Button";
import AnalysisIconSvg from "../assets/icons/analysis-icon.svg";
import InsertIconSvg from "../assets/icons/insert-icon.svg";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";

const Analysis = () => {
  const dispatch = useDispatch();
  const fits = useSelector((state) => state.analysis.fits);
  const activeFit = useSelector((state) => state.analysis.activeFit);

  const [showInsertPopup, setShowInsertPopup] = useState(false);

  const handleCreateNewFit = () => {
    dispatch(createNewFit());
  };

  const handleCloseFit = (fitId) => {
    dispatch(closeFit(fitId));
  };

  const handleSetActiveFit = (fitId) => {
    dispatch(setActiveFit(fitId));
  };

  const handleInsert = (insertData) => {
    // Store the inserted file information in fit content
    if (activeFit) {
      const currentFit = fits.find((fit) => fit.id === activeFit);
      if (currentFit) {
        const newContent = [...currentFit.content, insertData];
        dispatch(updateFitContent({ fitId: activeFit, content: newContent }));
      }
    }

    setShowInsertPopup(false);
  };

  const handleFileRemove = (fileName, fileType) => {
    if (activeFit) {
      const currentFit = fits.find((fit) => fit.id === activeFit);
      if (currentFit) {
        // Remove the file from content based on fileName and type
        const newContent = currentFit.content.filter((item) => {
          const itemFileName = item.source === 'uploaded' ? item.file : item.file.name;
          return !(itemFileName === fileName && item.type === fileType);
        });
        dispatch(updateFitContent({ fitId: activeFit, content: newContent }));
      }
    }
  };

  return (
    <div
      className="flex flex-col bg-gray-50"
      style={{ height: "calc(100vh - 73px)" }}
    >
      {/* Main Content */}
      <div className="flex-1">
        {fits.length === 0 ? (
          // Empty state with "Create New Fit" button

          <div className="flex items-center justify-center flex-col gap-12 h-full">
            <div className="flex flex-col items-center gap-6">
              <img src={AnalysisIconSvg} alt="Analysis" className="w-52 h-52" />
              <p className="text-gray-500 text-lg text-center">
                No fits created yet.
              </p>
            </div>
            <Button
              onClick={handleCreateNewFit}
              variant="primary"
              size="lg"
            >
              Create New Fit
            </Button>
          </div>
        ) : (
          // Fit tabs interface
          <div className="bg-white h-full flex flex-col">
            {/* Tabs Header */}
            <div className="flex gap-2 border-b border-gray-200 px-4 pt-4 bg-slate-50">
              {fits.map((fit) => (
                <button
                  key={fit.id}
                  onClick={() => handleSetActiveFit(fit.id)}
                  className={`group flex items-center gap-2 px-4 py-2 text-lg font-medium border-b-2 transition-colors ${
                    activeFit === fit.id
                      ? "text-[#E83F24] border-[#E83F24]"
                      : "text-gray-600 border-transparent hover:text-gray-900"
                  }`}
                >
                  {fit.name}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCloseFit(fit.id);
                    }}
                    className="p-0.5 rounded hover:bg-gray-200 group-hover:bg-[#E83F24]/10"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </button>
              ))}
              <button
                onClick={handleCreateNewFit}
                className="px-3 py-2 text-gray-500 hover:text-gray-700 text-sm"
                title="Create New Fit"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 p-6">
              {fits.map((fit) => (
                <div
                  key={fit.id}
                  className={`h-full ${
                    activeFit === fit.id ? "block" : "hidden"
                  }`}
                >
                  {fit.content.length === 0 ? (
                    // Empty fit content with "Insert" button
                    <div className="flex items-center justify-center flex-col gap-12 h-full">
                      <div className="flex flex-col items-center gap-6">
                        <img
                          src={InsertIconSvg}
                          alt="Insert"
                          className="w-52 h-52"
                        />
                        <p className="text-gray-500 text-lg text-center">
                          Ready to insert data.
                        </p>
                      </div>
                      <Button
                        onClick={() => setShowInsertPopup(true)}
                        variant="primary"
                        size="lg"
                      >
                        Insert Data
                      </Button>
                    </div>
                  ) : (
                    // Render the full analysis layout with centered horizontal toolbar
                    <div className="h-full flex flex-col">
                      <div className="py-2">
                        <ActionButtons onAddFile={() => setShowInsertPopup(true)} />
                      </div>

                      <SimpleBar className="flex-1 mt-6" style={{ maxHeight: "calc(100vh - 220px)" }}>
                        <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-6">
                            <DataSetConfiguration
                              fitId={fit.id}
                              insertedFiles={fit.content.filter(item => item.type === 'dataset')}
                              onFileRemove={handleFileRemove}
                            />
                            <DataTable />
                          </div>
                          <div>
                            <PhaseConfiguration
                              fitId={fit.id}
                              insertedFiles={fit.content.filter(item => item.type === 'phase')}
                              onFileRemove={handleFileRemove}
                            />
                          </div>
                        </div>
                      </SimpleBar>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Insert Popup */}
      {showInsertPopup && (
        <InsertPopup
          onClose={() => setShowInsertPopup(false)}
          onInsert={handleInsert}
        />
      )}
    </div>
  );
};

export default Analysis;
