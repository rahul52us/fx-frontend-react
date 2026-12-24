import store from "../../../../../store/store";
import { normalizeDate } from "../../../exportsRegister/component/utils/function";

export const exposureRefNumberOptions = [
  { label: "123456", value: "123456" },
  { label: "123457", value: "123457" },
  { label: "123458", value: "123458" },
];

export const calculateHedgeRate = (values: any) => {
  const { exposureType, spotBooked, forwardPoints, bankMargin } = values;

  const spot = parseFloat(spotBooked) || 0;
  const points = parseFloat(forwardPoints) || 0;
  const margin = parseFloat(bankMargin) || 0;

  if (exposureType && spotBooked && forwardPoints && bankMargin) {
    let calculatedRate = 0;

    if (
      exposureType.toLowerCase().includes("export") ||
      exposureType === "exports" ||
      exposureType === "export"
    ) {
      calculatedRate = spot + points - margin;
    } else if (
      exposureType.toLowerCase().includes("import") ||
      exposureType === "imports" ||
      exposureType === "import"
    ) {
      calculatedRate = spot + points + margin;
    }
    return calculatedRate.toFixed(2);
  }

  return "";
};

const normalizeValidDate = (value?: string | Date): string => {
  if (!value) return "";
  const raw =
    typeof value === "string"
      ? value.trim().split(/[T\s]/)[0]
      : value;
  const normalized = normalizeDate(raw);
  if (!normalized || !/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    return "";
  }
  const [year, month, day] = normalized.split("-").map(Number);
  if (!year || month < 1 || month > 12 || day < 1 || day > 31) {
    return "";
  }
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return "";
  }
  return normalized;
};

const resolveSelectOption = (options: any[], rawValue: any) => {
  if (!rawValue) return null;
  if (typeof rawValue === "object") {
    const val = rawValue.value ?? rawValue.label;
    if (!val || String(val).trim() === "" || String(val).trim() === "0") {
      return null;
    }
    return rawValue;
  }
  const strVal = String(rawValue).trim();
  if (!strVal || strVal === "0") return null;
  const found = (options || []).find(
    (opt: any) =>
      String(opt?.value ?? "").trim().toLowerCase() === strVal.toLowerCase()
  );
  return found || { label: strVal, value: strVal };
};

const resolveBankOption = (rawBank: any, rawBusinessUnit: any) => {
  if (!rawBank) return null;
  if (typeof rawBank === "object") {
    const val = rawBank.value ?? rawBank.label;
    if (!val || String(val).trim() === "" || String(val).trim() === "0") {
      return null;
    }
    return rawBank;
  }
  const strBank = String(rawBank).trim();
  if (!strBank || strBank === "0") return null;
  const unitBanks = store.auth.getBanksByBusinessUnit(rawBusinessUnit) || [];
  const found =
    unitBanks.find(
      (b: any) =>
        String(b?.value ?? "").trim().toLowerCase() === strBank.toLowerCase()
    ) ||
    (store.auth.banksData || []).find(
      (b: any) =>
        String(b?.value ?? "").trim().toLowerCase() === strBank.toLowerCase()
    );
  return found || { label: strBank, value: strBank };
};

export const getForwardRegisterInitialValues = (editData: any = {}) => {
  const rawBusinessUnit =
    editData?.bussinessUnit ?? editData?.businessUnit ?? "";

  return {
    bookingDate: normalizeValidDate(editData?.bookingDate),
    exposureType: editData?.exposureType ?? "",
    subExposureType: editData?.subExposureType ?? "",
    bank: resolveBankOption(editData?.bank, rawBusinessUnit),
    bussinessUnit: resolveSelectOption(
      store.auth.bussinessUnitsData,
      rawBusinessUnit
    ),
    currency: resolveSelectOption(
      store.auth.currenciesData,
      editData?.currency
    ),

    hedgeDealReferenceNumber:
      editData?.hedgeDealReferenceNumber ?? editData?.hedgeDealRefNo ?? "",

    hedgeAmount: editData?.hedgeAmount ?? "",
    spotBooked: editData?.spotBooked ?? "",
    forwardPoints: editData?.forwardPoints ?? "",
    bankMargin: editData?.bankMargin ?? "",
    hedgeRate: editData?.hedgeRate ?? "",

    dueDateFrom: normalizeValidDate(editData?.dueDateFrom),
    dueDateTo: normalizeValidDate(editData?.dueDateTo),

    exposureRefs: editData?.exposureRefs ?? [],
    outstandingAmount: editData?.outstandingAmount ?? "",
  };
};
