import { ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FORMAT_TO_MIME } from "../formatTo";

const ACCEPT = Object.values(FORMAT_TO_MIME).join(",");

type FileSelectButtonProps = {
  onSelect: (files: FileList) => void;
  label?: string;
};

export function FileSelectButton({
  onSelect,
  label = "Select Images",
}: FileSelectButtonProps) {
  return (
    <Button asChild className="cursor-pointer">
      <Label htmlFor="file">
        <ImagePlus />
        {label}
        <Input
          id="file"
          type="file"
          name="file"
          multiple
          accept={ACCEPT}
          onChange={(e) => {
            if (e.currentTarget.files?.length) {
              onSelect(e.currentTarget.files);
            }
            e.currentTarget.value = "";
          }}
          hidden
        />
      </Label>
    </Button>
  );
}
