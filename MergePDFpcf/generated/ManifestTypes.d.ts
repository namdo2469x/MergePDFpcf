/*
*This is auto generated from the ControlManifest.Input.xml file
*/

// Define IInputs and IOutputs Type. They should match with ControlManifest.
export interface IInputs {
    pdfList: ComponentFramework.PropertyTypes.StringProperty;
    mergedPdfBase64: ComponentFramework.PropertyTypes.StringProperty;
}
export interface IOutputs {
    mergedPdfBase64?: string;
}
