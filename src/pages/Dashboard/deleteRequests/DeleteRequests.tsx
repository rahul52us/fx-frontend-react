import {
  Badge,
  Box,
  Button,
  HStack,
  Tab,
  TabList,
  Tabs,
  Text,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import axios from "axios";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DeleteConfirmationModal from "../../../config/component/common/DeleteConfirmationModal/DeleteConfirmationModal";
import RestrictedAccess from "../../../config/component/common/RestrictedAccess/RestrictedAccess";
import CustomTable from "../../../config/component/CustomTable/CustomTable";
import store from "../../../store/store";
import AmountSettledList from "../exportsRegister/component/ExportRegisterTable/AmountSettledList";
import HedgeDealsDrawer from "../exportsRegister/component/ExportRegisterTable/HedgeDealsDrawer";

const url = process.env.REACT_APP_FX_BASE_URL;

type SectionKey =
  | "exportData"
  | "importData"
  | "forwardData"
  | "exposureSettlementData"
  | "eefcData"
  | "forwardCancellationData"
  | "pcfcData";

interface SectionConfig {
  key: SectionKey;
  label: string;
  formType: string;
}

interface SectionState {
  data: any[];
  currentPage: number;
  totalPages: number;
}

const SECTION_CONFIGS: SectionConfig[] = [
  { key: "exportData", label: "Export Register", formType: "exportRegister" },
  { key: "importData", label: "Import Register", formType: "importRegister" },
  { key: "forwardData", label: "Forward Register", formType: "forwardRegister" },
  {
    key: "exposureSettlementData",
    label: "Exposure Settlement",
    formType: "exposureSettlementReport",
  },
  { key: "eefcData", label: "EEFC Register", formType: "eefcRegister" },
  {
    key: "forwardCancellationData",
    label: "Forward Cancellation",
    formType: "forwardCancellationPcfc",
  },
  { key: "pcfcData", label: "PCFC", formType: "pcfc" },
];

const INITIAL_SECTIONS_STATE: Record<SectionKey, SectionState> = {
  exportData: { data: [], currentPage: 1, totalPages: 1 },
  importData: { data: [], currentPage: 1, totalPages: 1 },
  forwardData: { data: [], currentPage: 1, totalPages: 1 },
  exposureSettlementData: { data: [], currentPage: 1, totalPages: 1 },
  eefcData: { data: [], currentPage: 1, totalPages: 1 },
  forwardCancellationData: { data: [], currentPage: 1, totalPages: 1 },
  pcfcData: { data: [], currentPage: 1, totalPages: 1 },
};

const statusColumn = {
  headerName: "Status",
  key: "status",
  type: "component",
  metaData: {
    component: (row: any) => (
      <Badge colorScheme="red" variant="subtle" borderRadius="full" px={2}>
        {row.status || "--"}
      </Badge>
    ),
  },
};

const remarkColumn = {
  headerName: "Remark",
  key: "remark",
  type: "component",
  metaData: {
    component: (row: any) => <Text>{row.remark || "--"}</Text>,
  },
};

const getColumnsForSection = (sectionKey: SectionKey, actionColumn: any) => {
  switch (sectionKey) {
    case "exportData":
      return [
        { headerName: "Created On", key: "createdAt" },
        statusColumn,
        { headerName: "Exposure Type", key: "exposureType" },
        { headerName: "PO No", key: "poNo" },
        { headerName: "PO Date", key: "poDate" },
        { headerName: "Party Name", key: "partyName" },
        { headerName: "Bank", key: "bank" },
        { headerName: "Business Unit", key: "businessUnit" },
        { headerName: "Invoice No", key: "invoiceNo" },
        { headerName: "Invoice Date", key: "invoiceDate" },
        { headerName: "BL Date", key: "blDate" },
        { headerName: "Payment Terms", key: "paymentTerms" },
        { headerName: "Due Date", key: "dueDate" },
        { headerName: "Currency", key: "currency" },
        { headerName: "Amount", key: "amount" },
        { headerName: "INR Amount", key: "inrAmount" },
        { headerName: "Outstanding Amount", key: "outstandingAmount" },
        { headerName: "Outstanding INR", key: "outstandingAmountInINR" },
        { headerName: "Unhedged Amount", key: "unhedgedAmount" },
        { headerName: "Spot on BMK Date", key: "spotOnBmkDate" },
        { headerName: "Premium on BMK Date", key: "premiumOnBmkDate" },
        { headerName: "BMK Rate", key: "bmkRate" },
        { headerName: "RM Policy Rate", key: "rmPolicyRate" },
        { headerName: "Budget Rate", key: "budgetRate" },
        { headerName: "Invoice Raised", key: "invoiceRaised" },
        { headerName: "Advance Payment", key: "advancePayment" },
        { headerName: "Advance Realization Rate", key: "advanceRealizationRate" },
        { headerName: "Amount Settled", key: "amountSettled" },
        { headerName: "Settlement Rate", key: "settlementRate" },
        { headerName: "P/L in INR", key: "PlInINR" },
        remarkColumn,
        {
          headerName: "Amount Settled List",
          key: "amountSettledList",
          type: "component",
          metaData: {
            component: (row: any) => <AmountSettledList {...row} />,
          },
        },
        {
          headerName: "Hedge Deals",
          key: "hedgeDeals",
          type: "component",
          metaData: {
            component: (row: any) => <HedgeDealsDrawer {...row} />,
          },
        },
        actionColumn,
      ];

    case "importData":
      return [
        { headerName: "Created On", key: "createdAt" },
        statusColumn,
        { headerName: "Exposure Type", key: "exposureType" },
        { headerName: "PO No", key: "poNo" },
        { headerName: "PO Date", key: "poDate" },
        { headerName: "Party Name", key: "partyName" },
        { headerName: "Bank", key: "bank" },
        { headerName: "Business Unit", key: "businessUnit" },
        { headerName: "Invoice No", key: "invoiceNo" },
        { headerName: "Invoice Date", key: "invoiceDate" },
        { headerName: "BL Date", key: "blDate" },
        { headerName: "Payment Terms", key: "paymentTerms" },
        { headerName: "Due Date", key: "dueDate" },
        { headerName: "Currency", key: "currency" },
        { headerName: "Amount", key: "amount" },
        { headerName: "Budget Rate", key: "budgetRate" },
        { headerName: "Import Reg Hedge Amount", key: "importRegHedgeAmount" },
        { headerName: "Import Hedged Rate", key: "importHedgedRate" },
        { headerName: "Spot on BMK Date", key: "spotOnBmkDate" },
        { headerName: "Premium on BMK Date", key: "premiumOnBmkDate" },
        { headerName: "BMK Rate", key: "bmkRate" },
        { headerName: "RM Policy Rate", key: "rmPolicyRate" },
        { headerName: "Outstanding Amount", key: "outstandingAmount" },
        { headerName: "Outstanding Amount (INR)", key: "outstandingAmountInInr" },
        { headerName: "Unhedged Amount", key: "unhedgedAmount" },
        { headerName: "Invoice Raised", key: "invoiceRaised" },
        { headerName: "Advance Payment", key: "advancePayment" },
        { headerName: "Advance Realization Rate", key: "advanceRealizationRate" },
        { headerName: "Amount Settled", key: "amountSettled" },
        { headerName: "Settlement Rate", key: "settlementRate" },
        { headerName: "P/L in INR", key: "PlInINR" },
        remarkColumn,
        {
          headerName: "Amount Settled List",
          key: "amountSettledList",
          type: "component",
          metaData: {
            component: (row: any) => <AmountSettledList {...row} />,
          },
        },
        {
          headerName: "Hedge Deals",
          key: "hedgeDeals",
          type: "component",
          metaData: {
            component: (row: any) => <HedgeDealsDrawer {...row} />,
          },
        },
        actionColumn,
      ];

    case "forwardData":
      return [
        { headerName: "Created On", key: "createdAt" },
        statusColumn,
        { headerName: "Booking Date", key: "bookingDate" },
        { headerName: "Exposure Type", key: "exposureType" },
        { headerName: "Bank", key: "bank" },
        { headerName: "Business Unit", key: "bussinessUnit" },
        { headerName: "Hedge Deal Ref No", key: "hedgeDealReferenceNumber" },
        { headerName: "Currency", key: "currency" },
        { headerName: "Hedge Amount", key: "hedgeAmount" },
        { headerName: "Spot Booked", key: "spotBooked" },
        { headerName: "Forward Points", key: "forwardPoints" },
        { headerName: "Bank Margin", key: "bankMargin" },
        { headerName: "Hedge Rate", key: "hedgeRate" },
        { headerName: "Delivery Date From", key: "dueDateFrom" },
        { headerName: "Delivery Date To", key: "dueDateTo" },
        { headerName: "Outstanding Amount", key: "outstandingAmount" },
        { headerName: "Outstanding Amount (INR)", key: "outstandingAmountInInr" },
        { headerName: "Settled Amount", key: "settledAmount" },
        { headerName: "Settlement Rate", key: "settlementdRate" },
        { headerName: "Cancelled Amount", key: "cancelledAmount" },
        { headerName: "Cancellation Rate", key: "cancellationRate" },
        { headerName: "P/L on Cancellation (INR)", key: "plOnCancellationInInr" },
        { headerName: "Allocated Amount", key: "allocatedAmount" },
        actionColumn,
      ];

    case "exposureSettlementData":
      return [
        { headerName: "Created At", key: "createdAt" },
        statusColumn,
        { headerName: "Settlement Date", key: "settlementDate" },
        { headerName: "Settlement Input Date", key: "settlementInputDate" },
        { headerName: "Exposure Type", key: "exposureType" },
        { headerName: "Settlement Type", key: "settlementType" },
        { headerName: "PO Number", key: "poNumber" },
        { headerName: "Invoice / BC Number", key: "invoiceBcNumber" },
        { headerName: "Party Name", key: "partyName" },
        { headerName: "Business Unit", key: "bussinessUnit" },
        { headerName: "Bank", key: "bank" },
        { headerName: "Currency", key: "currency" },
        { headerName: "Outstanding Amount", key: "outStandingAmount" },
        { headerName: "Due Date", key: "dueDate" },
        { headerName: "Settled Amount", key: "settledAmount" },
        { headerName: "Settlement Rate", key: "settlementRate" },
        { headerName: "Settled Amount (INR)", key: "settledAmountInInr" },
        { headerName: "RM Policy Rate", key: "rmPolicyRate" },
        { headerName: "RMP vs Settlement Rate", key: "rmpRateVsSettlementRate" },
        { headerName: "Spot on Settlement Date", key: "spotOnSettlementDate" },
        { headerName: "Market vs Settlement Rate", key: "marketVsSettlementRate" },
        actionColumn,
      ];

    case "eefcData":
      return [
        { headerName: "Created At", key: "createdAt" },
        statusColumn,
        { headerName: "Settlement Date", key: "settlementDate" },
        { headerName: "Exposure Type", key: "exposureType" },
        { headerName: "Exposure Reference Number", key: "exposureReferenceNumber" },
        { headerName: "Business Unit", key: "bussinessUnit" },
        { headerName: "Bank", key: "bank" },
        { headerName: "Currency", key: "currency" },
        { headerName: "Amount", key: "amount" },
        { headerName: "Amount in INR", key: "amountInInr" },
        { headerName: "Reference Rate", key: "referenceRate" },
        { headerName: "Closing Balance", key: "closingBalance" },
        { headerName: "Weighted Average Rate", key: "weightedAverageRate" },
        { headerName: "Closing Balance in INR", key: "closingBalanceInIn" },
        actionColumn,
      ];

    case "forwardCancellationData":
      return [
        { headerName: "Created Date", key: "createdAt" },
        statusColumn,
        { headerName: "Deal Type", key: "dealType" },
        { headerName: "Exposure Type", key: "exposureType" },
        { headerName: "Transaction Date", key: "transactionDate" },
        { headerName: "Forward Deal ID", key: "forwardDealId" },
        { headerName: "Bank", key: "bank" },
        { headerName: "Business Unit", key: "businessUnit" },
        { headerName: "Currency", key: "currency" },
        { headerName: "Outstanding Amount", key: "outstandingAmount" },
        { headerName: "Cancellation Amount", key: "cancellationAmount" },
        { headerName: "Booked Rate", key: "bookedRate" },
        { headerName: "Spot Booked", key: "spotBooked" },
        { headerName: "Forward Premium", key: "fwdPremium" },
        { headerName: "Cash Tom Spot", key: "cashTomSpot" },
        { headerName: "Bank Margin", key: "bankMargin" },
        { headerName: "Delivery Date From", key: "deliveryDateFrom" },
        { headerName: "Delivery Date To", key: "deliveryDateTo" },
        { headerName: "Net Cancellation Rate", key: "netCancellationRate" },
        { headerName: "P/L in FCY", key: "plInFCY" },
        { headerName: "P/L in INR", key: "plInINR" },
        { headerName: "Wash Rate", key: "washRate" },
        actionColumn,
      ];

    case "pcfcData":
      return [
        { headerName: "Created On", key: "createdAt" },
        statusColumn,
        { headerName: "PCFC Input Date", key: "pcfcInputDate" },
        { headerName: "Drawdown Date", key: "drawdownDate" },
        { headerName: "Due Date", key: "dueDate" },
        { headerName: "Bank", key: "bank" },
        { headerName: "Trade Reference Number", key: "tradeReferenceNumber" },
        { headerName: "Currency", key: "currency" },
        { headerName: "Bank Spread", key: "bankSpread" },
        { headerName: "Floating Interest Rate", key: "floatingInterestRate" },
        { headerName: "Total Interest Rate", key: "totalInterestRate" },
        { headerName: "Drawdown Amount", key: "drawdownAmount" },
        { headerName: "Drawdown Rate", key: "drawdownRate" },
        { headerName: "Amount Settled", key: "amountSettled" },
        { headerName: "Outstanding Amount", key: "outStandingAmount" },
        actionColumn,
      ];
  }
};

const DeleteRequests = () => {
  const [sectionsState, setSectionsState] = useState<
    Record<SectionKey, SectionState>
  >(INITIAL_SECTIONS_STATE);
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const hasSelectedInitialTab = useRef(false);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState<string | number | null>(null);
  const [selectedDelete, setSelectedDelete] = useState<{
    row: any;
    formType: string;
  } | null>(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const isAdmin = String(store.auth.role || "").toLowerCase() === "admin";

  const loadRequests = useCallback(
    async (currentPage = 1) => {
      setLoading(true);
      try {
        const response = await axios.post(
          `${url}/delup/getdeleterequestdata/`,
          {
            formType: "all",
            userToken: "abcxyz",
            page: currentPage,
          }
        );

        const dataObj = response.data?.data ?? {};
        const nextState = { ...INITIAL_SECTIONS_STATE };

        SECTION_CONFIGS.forEach(({ key }) => {
          const sectionPayload = dataObj[key];
          nextState[key] = {
            data: Array.isArray(sectionPayload?.data)
              ? sectionPayload.data
              : [],
            currentPage: sectionPayload?.current_page || 1,
            totalPages: Math.max(sectionPayload?.total_pages || 1, 1),
          };
        });

        setSectionsState(nextState);

        if (!hasSelectedInitialTab.current) {
          const firstNonEmptyIndex = SECTION_CONFIGS.findIndex(
            ({ key }) => nextState[key].data.length > 0
          );
          if (firstNonEmptyIndex !== -1) {
            setActiveTabIndex(firstNonEmptyIndex);
          }
          hasSelectedInitialTab.current = true;
        }
      } catch (error) {
        toast({
          title: "Could not load delete requests",
          status: "error",
          isClosable: true,
        });
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    if (isAdmin) loadRequests(1);
  }, [isAdmin, loadRequests]);

  const activeSection = SECTION_CONFIGS[activeTabIndex] || SECTION_CONFIGS[0];
  const activeSectionState = sectionsState[activeSection.key];

  const approve = useCallback(
    async (row: any, formType: string) => {
      const rowId = row.rowId ?? row.row_id ?? row._id;
      if (!rowId) {
        toast({
          title: "Request has no row ID",
          status: "error",
          isClosable: true,
        });
        return;
      }
      setWorking(rowId);
      try {
        await axios.post(`${url}/delup/deleterow/`, {
          formType: row.formType || formType,
          rowId,
          userToken: "abcxyz",
        });
        toast({
          title: "Delete request approved",
          status: "success",
          isClosable: true,
        });
        await loadRequests(activeSectionState.currentPage);
      } catch (error) {
        toast({
          title: "Could not approve delete request",
          status: "error",
          isClosable: true,
        });
      } finally {
        setWorking(null);
      }
    },
    [activeSectionState.currentPage, loadRequests, toast]
  );

  const handleOpenConfirm = useCallback(
    (row: any, formType: string) => {
      setSelectedDelete({ row, formType });
      onOpen();
    },
    [onOpen]
  );

  const handleCloseConfirm = useCallback(() => {
    if (working) return;
    setSelectedDelete(null);
    onClose();
  }, [onClose, working]);

  const handleConfirmDelete = useCallback(async () => {
    if (!selectedDelete) return;
    await approve(selectedDelete.row, selectedDelete.formType);
    setSelectedDelete(null);
    onClose();
  }, [approve, onClose, selectedDelete]);

  const columns = useMemo(() => {
    const actionColumn = {
      headerName: "Action",
      key: "action",
      type: "component",
      metaData: {
        component: (row: any) => {
          const rowId = row.rowId ?? row.row_id ?? row._id;
          return (
            <Button
              size="sm"
              colorScheme="red"
              onClick={() => handleOpenConfirm(row, activeSection.formType)}
              isLoading={working === rowId}
            >
              Approve delete
            </Button>
          );
        },
      },
    };

    return getColumnsForSection(activeSection.key, actionColumn);
  }, [activeSection.formType, activeSection.key, handleOpenConfirm, working]);

  if (!isAdmin) return <RestrictedAccess />;

  return (
    <Box p={6}>
      <Tabs
        index={activeTabIndex}
        onChange={setActiveTabIndex}
        variant="soft-rounded"
        colorScheme="blue"
        mb={4}
      >
        <TabList flexWrap="wrap" gap={2}>
          {SECTION_CONFIGS.map(({ key, label }) => {
            const count = sectionsState[key].data.length;
            return (
              <Tab key={key} fontSize="sm">
                <HStack spacing={2}>
                  <Text>{label}</Text>
                  <Badge
                    colorScheme={count > 0 ? "red" : "gray"}
                    borderRadius="full"
                    px={2}
                  >
                    {count}
                  </Badge>
                </HStack>
              </Tab>
            );
          })}
        </TabList>
      </Tabs>

      <CustomTable
        title={`Delete Requests — ${activeSection.label}`}
        columns={columns}
        data={activeSectionState.data}
        loading={loading}
        serial={{ show: true }}
        actions={{
          resetData: {
            show: true,
            function: () => loadRequests(1),
          },
          pagination: {
            show: true,
            currentPage: activeSectionState.currentPage,
            totalPages: activeSectionState.totalPages,
            onClick: (newPage: number) => loadRequests(newPage),
          },
        }}
      />

      <DeleteConfirmationModal
        isOpen={isOpen}
        onClose={handleCloseConfirm}
        onConfirm={handleConfirmDelete}
        title="Approve Delete Request"
        description={`Are you sure you want to delete${
          selectedDelete?.row?.poNo
            ? ` PO No "${selectedDelete.row.poNo}"`
            : " this entry"
        } from ${activeSection.label}? You can't undo this action afterwards.`}
        isLoading={Boolean(working)}
      />
    </Box>
  );
};

export default DeleteRequests;
