import React, { createContext, useContext, useState, useCallback, useRef } from "react";

const UploadContext = createContext(null);

// Initial file data structure
const initialFileData = {
  uploaded: [],
  raw: [],
  processed: [],
  cif: [],
  metadata: [],
  analysis: [],
  recipes: [],
  stage: [],
};

export const UploadProvider = ({ children }) => {
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [pendingUploads, setPendingUploads] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const onUploadCompleteRef = useRef(null);

  // Persistent file data storage (survives navigation)
  const [fileData, setFileData] = useState(initialFileData);
  const [fileContentsMap, setFileContentsMap] = useState({});
  const [isInitialized, setIsInitialized] = useState(false);

  // File to be opened in Preprocessing (set when clicking preprocessing icon)
  const [pendingPreprocessingFile, setPendingPreprocessingFile] = useState(null);

  const openUploadDialog = useCallback(() => {
    setIsUploadDialogOpen(true);
  }, []);

  const closeUploadDialog = useCallback(() => {
    setIsUploadDialogOpen(false);
  }, []);

  const setOnUploadComplete = useCallback((callback) => {
    onUploadCompleteRef.current = callback;
  }, []);

  const handleFilesUploaded = useCallback(
    (uploadedData) => {
      if (onUploadCompleteRef.current) {
        onUploadCompleteRef.current(uploadedData);
      } else {
        // Store in pending uploads if no callback registered (Dashboard not mounted)
        setPendingUploads((prev) => [...prev, uploadedData]);
      }
      closeUploadDialog();
    },
    [closeUploadDialog]
  );

  // Function to get and clear pending uploads (called by Dashboard on mount)
  const consumePendingUploads = useCallback(() => {
    const uploads = [...pendingUploads];
    setPendingUploads([]);
    return uploads;
  }, [pendingUploads]);

  // Function to sync uploaded files from Dashboard
  const syncUploadedFiles = useCallback((files) => {
    setUploadedFiles(files);
  }, []);

  // Function to update file data
  const updateFileData = useCallback((updater) => {
    setFileData((prev) => {
      const newData = typeof updater === "function" ? updater(prev) : updater;
      return newData;
    });
  }, []);

  // Function to update file contents map
  const updateFileContentsMap = useCallback((updater) => {
    setFileContentsMap((prev) => {
      const newData = typeof updater === "function" ? updater(prev) : updater;
      return newData;
    });
  }, []);

  // Function to initialize data (called by Dashboard on first mount)
  const initializeData = useCallback((data, contentsMap) => {
    if (!isInitialized) {
      setFileData(data);
      setFileContentsMap(contentsMap || {});
      setIsInitialized(true);
    }
  }, [isInitialized]);

  // Function to set file for preprocessing page
  const setPreprocessingFile = useCallback((fileInfo) => {
    setPendingPreprocessingFile(fileInfo);
  }, []);

  // Function to consume and clear the pending preprocessing file
  const consumePreprocessingFile = useCallback(() => {
    const file = pendingPreprocessingFile;
    setPendingPreprocessingFile(null);
    return file;
  }, [pendingPreprocessingFile]);

  return (
    <UploadContext.Provider
      value={{
        isUploadDialogOpen,
        openUploadDialog,
        closeUploadDialog,
        handleFilesUploaded,
        setIsUploadDialogOpen,
        setOnUploadComplete,
        consumePendingUploads,
        pendingUploads,
        uploadedFiles,
        syncUploadedFiles,
        // Persistent file data
        fileData,
        setFileData: updateFileData,
        fileContentsMap,
        setFileContentsMap: updateFileContentsMap,
        isInitialized,
        initializeData,
        // Preprocessing file handling
        pendingPreprocessingFile,
        setPreprocessingFile,
        consumePreprocessingFile,
      }}
    >
      {children}
    </UploadContext.Provider>
  );
};

export const useUpload = () => {
  const context = useContext(UploadContext);
  if (!context) {
    throw new Error("useUpload must be used within an UploadProvider");
  }
  return context;
};

export default UploadContext;
