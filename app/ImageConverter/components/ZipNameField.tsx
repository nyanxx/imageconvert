import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ZipNameFieldProps = {
  value: string;
  onChange: (value: string) => void;
};

export function ZipNameField({ value, onChange }: ZipNameFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="zip-name">Archive name</Label>
      <div className="flex items-center gap-1">
        <Input
          id="zip-name"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-48"
        />
        <span className="text-sm text-muted-foreground">.zip</span>
      </div>
    </div>
  );
}
