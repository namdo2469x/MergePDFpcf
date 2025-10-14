import { IInputs, IOutputs } from "./generated/ManifestTypes";
import PDFMerger from "pdf-merger-js/browser";

export class MergePDFpcf implements ComponentFramework.StandardControl<IInputs, IOutputs> {
  private notifyOutputChanged!: () => void;
  private mergedBase64: string | null = null;
  private pdfList: string[] = [];

  public init(
    context: ComponentFramework.Context<IInputs>,
    notifyOutputChanged: () => void
  ): void {
    this.notifyOutputChanged = notifyOutputChanged;
  }

  constructor() {

  }

  public updateView(context: ComponentFramework.Context<IInputs>): void {
    const list = context.parameters.pdfList.raw as string;
    if (!list) return;

    let parsed: string[];
    try {
      parsed = JSON.parse(list);
    } catch (e) {
      console.error("Invalid JSON input for pdfList:", list);
      return;
    }

    // Avoid reprocessing same input
    if (JSON.stringify(parsed) === JSON.stringify(this.pdfList)) return;
    this.pdfList = parsed;

    // Kick off async merge
    this.mergePdfs(parsed);
  }

  private async mergePdfs(pdfArray: string[]): Promise<void> {
    try {
      const merger = new PDFMerger();

      for (const item of pdfArray) {
        // Works for both Base64 data URLs or external URLs
        await merger.add(item);
      }

      const mergedBlob = await merger.saveAsBlob();
      const base64 = await this.blobToBase64(mergedBlob);
      this.mergedBase64 = base64.split(",")[1]; // strip prefix
      this.notifyOutputChanged();
    } catch (error) {
      console.error("Error merging PDFs:", error);
    }
  }

  public getOutputs(): IOutputs {
    return {
      mergedPdfBase64: this.mergedBase64 || "",
    };
  }

  public destroy(): void { }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}
