import axios from "axios";
import { useFormikContext } from "formik";
import { useEffect, useRef } from "react";

const ExposureSettlementController = ({
  setPoOptions,
  setInvoiceOptions,
  setIsPoDisabled,
  setIsInvoiceDisabled,
  isEdit
}: {
  setPoOptions: (data: any[]) => void;
  setInvoiceOptions: (data: any[]) => void;
  setIsPoDisabled: any;
  setIsInvoiceDisabled: any;
  isEdit: boolean
}) => {
  const { values, setFieldValue } = useFormikContext<any>();
  const url = process.env.REACT_APP_FX_BASE_URL;

  const {
    exposureType,
    settlementType,
    poNumber,
    invoiceBcNumber,
  } = values;

  const prevExposureSettlementRef = useRef({ exposureType, settlementType });
  const prevSelectionRef = useRef({ poNumber, invoiceBcNumber });
  const skipInitialFetchRef = useRef(isEdit);

  /* --------------------------------------------------
     0️⃣ RESET on Exposure / Settlement change
  -------------------------------------------------- */
  useEffect(() => {
    const prev = prevExposureSettlementRef.current;
    const hasChanged =
      prev.exposureType !== exposureType ||
      prev.settlementType !== settlementType;
    prevExposureSettlementRef.current = { exposureType, settlementType };

    if (!hasChanged) {
      return;
    }

    setFieldValue("poNumber", "");
    setFieldValue("invoiceBcNumber", "");

    setFieldValue("partyName", "");
    setFieldValue("businessUnit", "");
    setFieldValue("bank", "");
    setFieldValue("currency", "");
    setFieldValue("outstandingAmount", "");
    setFieldValue("dueDate", "");

    setPoOptions([]);
    setInvoiceOptions([]);

    setIsPoDisabled(false);
    setIsInvoiceDisabled(false);

    skipInitialFetchRef.current = false;
  }, [exposureType, settlementType, setFieldValue, setPoOptions, setInvoiceOptions, setIsPoDisabled, setIsInvoiceDisabled]);

  /* --------------------------------------------------
     1️⃣ PO ↔ Invoice mutual exclusivity + disable
  -------------------------------------------------- */
  useEffect(() => {
    const prev = prevSelectionRef.current;
    const hasChanged =
      prev.poNumber !== poNumber || prev.invoiceBcNumber !== invoiceBcNumber;
    prevSelectionRef.current = { poNumber, invoiceBcNumber };

    if (poNumber) {
      if (hasChanged && invoiceBcNumber) {
        setFieldValue("invoiceBcNumber", "");
      }
      setIsInvoiceDisabled(true);
      setIsPoDisabled(false);
    } else if (invoiceBcNumber) {
      if (hasChanged && poNumber) {
        setFieldValue("poNumber", "");
      }
      setIsPoDisabled(true);
      setIsInvoiceDisabled(false);
    } else {
      // none selected
      setIsPoDisabled(false);
      setIsInvoiceDisabled(false);
    }

    if (isEdit && !hasChanged) {
      return;
    }

    if (hasChanged) {
      // clear auto-populated exposure data on switch
      setFieldValue("partyName", "");
      setFieldValue("businessUnit", "");
      setFieldValue("bank", "");
      setFieldValue("currency", "");
      setFieldValue("outstandingAmount", "");
      setFieldValue("dueDate", "");

      skipInitialFetchRef.current = false;
    }
  }, [poNumber, invoiceBcNumber, isEdit, setFieldValue, setIsInvoiceDisabled, setIsPoDisabled]);

  /* --------------------------------------------------
     2️⃣ Fetch PO / Invoice numbers
  -------------------------------------------------- */
  useEffect(() => {
    if (!exposureType || !settlementType) return;

    const controller = new AbortController();
    let isCancelled = false;

    const fetchPoInv = async () => {
      try {
        const res = await axios.post(
          `${url}/exportregister/exprtimprtpoinvnum/`,
          { exposureType, settlementType },
          { signal: controller.signal }
        );

        if (!isCancelled && res.data?.status === "success") {
          setPoOptions(
            (res.data.data.poNum || []).map((po: string) => ({
              label: po,
              value: po,
            }))
          );

          setInvoiceOptions(
            (res.data.data.invNum || []).map((inv: string) => ({
              label: inv,
              value: inv,
            }))
          );
        }
      } catch (error: any) {
        if (axios.isCancel(error) || error?.name === "CanceledError") {
          return;
        }
        console.error("PO/Invoice fetch failed", error);
        if (!isCancelled) {
          setPoOptions([]);
          setInvoiceOptions([]);
        }
      }
    };

    fetchPoInv();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [exposureType, settlementType, url, setPoOptions, setInvoiceOptions]);

  /* --------------------------------------------------
     3️⃣ Fetch Exposure Data
  -------------------------------------------------- */
  useEffect(() => {
    if (skipInitialFetchRef.current) {
      return;
    }
    if (
      !exposureType ||
      !settlementType ||
      (!poNumber && !invoiceBcNumber)
    ) {
      return;
    }

    const controller = new AbortController();
    let isCancelled = false;

    const fetchExposureData = async () => {
      try {
        const payload = {
          exposureType,
          settlementType,
          poNum: poNumber || "",
          invNum: invoiceBcNumber || "",
        };

        const res = await axios.post(
          `${url}/exportregister/expimpexposuredata/`,
          payload,
          { signal: controller.signal }
        );

        if (!isCancelled && res.data?.status === "success" && res.data.data?.length) {
          const d = res.data.data[0];

          setFieldValue("partyName", d.partyName || "");
          setFieldValue("businessUnit", d.businessUnit || "");
          setFieldValue("bank", d.bank || "");
          setFieldValue("currency", d.currency || "");
          setFieldValue("outstandingAmount", d.outstandingAmount || "");
          setFieldValue("dueDate", d.dueDate || "");
        }
      } catch (error: any) {
        if (axios.isCancel(error) || error?.name === "CanceledError") {
          return;
        }
        console.error("Exposure data fetch failed", error);
      }
    };

    fetchExposureData();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [
    exposureType,
    settlementType,
    poNumber,
    invoiceBcNumber,
    setFieldValue,
    url
  ]);

  return null;
};

export default ExposureSettlementController;
