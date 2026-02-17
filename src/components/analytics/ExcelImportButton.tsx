import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { parseAnalyticsExcel } from "@/lib/parseAnalyticsExcel";
import type { AnalyticsRow } from "@/lib/analyticsTypes";

interface ExcelImportButtonProps {
  onImport: (rows: AnalyticsRow[]) => void;
}

export default function ExcelImportButton({ onImport }: ExcelImportButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset so the same file can be imported again
    if (inputRef.current) inputRef.current.value = "";

    try {
      const buffer = await file.arrayBuffer();
      const rows = parseAnalyticsExcel(buffer);
      toast.success(`Imported ${rows.length} rows from "${file.name}"`);
      onImport(rows);
    } catch (err: any) {
      toast.error(err?.message || "Failed to parse Excel file");
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={handleFile}
      />
      <Button
        variant="outline"
        size="sm"
        className="h-9"
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="h-4 w-4 mr-1.5" />
        Import Excel
      </Button>
    </>
  );
}
