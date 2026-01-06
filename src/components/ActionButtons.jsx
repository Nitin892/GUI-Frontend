import React from "react";
import {
  Play,
  BarChart3,
  FileText,
  Upload,
  Download,
  Bookmark,
} from "lucide-react";
import Button from "./ui/Button";

const ActionButtons = ({ vertical = false, onAddFile }) => {
  if (vertical) {
    return (
      <div className="py-4">
        <div className="inline-flex flex-col items-stretch gap-2 bg-gradient-to-b from-slate-50 to-white rounded-xl shadow-sm border border-gray-200 p-3">
          <Button variant="primary" icon={<Play className="w-5 h-5" />}>
            Start Fit
          </Button>
          <div className="h-px bg-gray-200 my-1" />
          <Button icon={<BarChart3 className="w-5 h-5" />}>Plotting</Button>
          <Button icon={<FileText className="w-5 h-5" />}>
            Report
          </Button>
          <div className="h-px bg-gray-200 my-1" />
          <Button
            icon={<Upload className="w-5 h-5" />}
            onClick={onAddFile}
          >
            Add File
          </Button>
          <Button icon={<Bookmark className="w-5 h-5" />}>
            Save Recipe
          </Button>
          <Button icon={<Download className="w-5 h-5" />}>
            Save Stage
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 bg-gradient-to-b from-slate-50 to-white rounded-xl shadow-sm border border-gray-200 p-3 justify-between">
      <div className="flex items-center gap-2">
        <Button icon={<Play className="w-5 h-5" />}>Start Fit</Button>
        <div className="w-px h-8 bg-gray-200" />
        <Button icon={<BarChart3 className="w-5 h-5" />}>Plotting</Button>
        <Button
          icon={<Upload className="w-5 h-5" />}
          onClick={onAddFile}
        >
          Add File
        </Button>
        <Button icon={<Bookmark className="w-5 h-5" />}>Save Recipe</Button>
        <Button icon={<Download className="w-5 h-5" />}>
          Save Stage
        </Button>
      </div>
      <Button variant="primary" icon={<FileText className="w-5 h-5" />}>
        Full Report
      </Button>
    </div>
  );
};

export default ActionButtons;
