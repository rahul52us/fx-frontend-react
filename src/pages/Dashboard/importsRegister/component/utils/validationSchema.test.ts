import { getImportRegisterValidationSchema } from "./validationSchema";

describe("Import Register Validation Schema", () => {
  it("rejects empty bank, businessUnit, and currency values (null, empty string, whitespace, empty object)", async () => {
    const editSchema = getImportRegisterValidationSchema(true);
    const basePayload = {
      exposureType: "da_dp",
      businessUnit: { label: "UNIT1", value: "UNIT1" },
      currency: { label: "USD", value: "USD" },
      amount: 1000,
      partyName: "XYZ Corp",
      bank: { label: "HDFC", value: "HDFC" },
      poNo: "PO-001",
      poDate: "2025-05-10",
      blDate: "2025-05-12",
      dueDate: "2025-06-12",
      paymentTerms: "30",
      budgetRate: "84.0",
    };

    await expect(editSchema.validate(basePayload)).resolves.toBeDefined();

    for (const invalidBank of [null, undefined, "", "   ", {}, { label: "", value: "" }]) {
      await expect(
        editSchema.validate({ ...basePayload, bank: invalidBank })
      ).rejects.toThrow("Bank is required");
    }

    for (const invalidUnit of [null, "", "   ", {}, { label: "", value: "" }]) {
      await expect(
        editSchema.validate({ ...basePayload, businessUnit: invalidUnit })
      ).rejects.toThrow("Business Unit is required");
    }

    for (const invalidCurrency of [null, "", "   ", {}, { label: "", value: "" }]) {
      await expect(
        editSchema.validate({ ...basePayload, currency: invalidCurrency })
      ).rejects.toThrow("Currency is required");
    }
  });
});
