import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

type QualitySliderProps = {
  value: number[];
  onChange: (value: number[]) => void;
};

export function QualitySlider({ value, onChange }: QualitySliderProps) {
  return (
    <div className="flex w-full max-w-md items-center gap-4">
      <Label htmlFor="quality-slider" className="shrink-0">
        Quality
      </Label>
      <Slider
        id="quality-slider"
        className="mx-auto"
        step={0.1}
        min={0.1}
        max={1}
        value={value}
        onValueChange={onChange}
      />
      <span className="w-8 text-right text-sm text-muted-foreground">
        {value[0].toFixed(1)}
      </span>
    </div>
  );
}
