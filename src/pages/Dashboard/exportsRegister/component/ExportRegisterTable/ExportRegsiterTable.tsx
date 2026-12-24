import {
  Box,
  Button,
  Collapse,
  Flex,
  Input,
  Select,
  SimpleGrid,
  Text,
  useDisclosure,
  useToast
} from "@chakra-ui/react";
import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { FiFilter, FiSearch, FiX } from "react-icons/fi";
import BulkUploadStatusModal from "../../../../../config/component/common/BulkUploadStatusModal/BulkUploadStatusModal";
import DeleteConfirmationModal from "../../../../../config/component/common/DeleteConfirmationModal/DeleteConfirmationModal";
import EditLogDrawer from "../../../../../config/component/common/EditLogDrawer/EditLogDrawer";
import RestrictedAccess from "../../../../../config/component/common/RestrictedAccess/RestrictedAccess";
import { useDeleteItem } from "../../../../../config/component/customHooks/useDeleteItem";
import { usePermission } from "../../../../../config/component/customHooks/usePermission";
import CustomTable from "../../../../../config/component/CustomTable/CustomTable";
import CustomDrawer from "../../../../../config/component/Drawer/CustomDrawer";
import Loader from "../../../../../config/component/Loader/Loader";
import store from "../../../../../store/store";
import ExposureForm from "../ExportsRegisterForm";
import { dummyExportRegisterData } from "../utils/constant";
import { calculateDueDate, exportToExcel, importFromExcel, normalizeExcelDate } from "../utils/function";
import { getExportRegisterValidationSchema } from "../utils/validationSchema";
import AmountSettledList from "./AmountSettledList";
import HedgeDealsDrawer from "./HedgeDealsDrawer";

const ExportRegisterTable = () => {
  const [exportData, setExportData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [editRow, setEditRow] = useState<any | null>(null);
  const [originalRow, setOriginalRow] = useState<any | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [uploadResults, setUploadResults] = useState<{
    success: number;
    failures: number;
    errors: any[];
  }>({ success: 0, failures: 0, errors: [] });
  const {
    isOpen: isStatusOpen,
    onOpen: onStatusOpen,
    onClose: onStatusClose,
  } = useDisclosure();
  const [isUploading, setIsUploading] = useState(false);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const { deleteItem } = useDeleteItem();

  // Permission checks
  const { canAdd, canEdit, canDelete, canView } = usePermission('exportRegister');

  // Delete Confirmation State
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();
  const [deleteRowData, setDeleteRowData] = useState<any>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const { isOpen: isFilterOpen, onToggle: onFilterToggle } = useDisclosure();

  const [filterState, setFilterState] = useState<any>({
    startDate: "",
    endDate: "",
    exposureType: "",
    search: ""
  });

  const [appliedFilters, setAppliedFilters] = useState<any>(null);

  const url = process.env.REACT_APP_FX_BASE_URL;

  function handleEdit(row: any) {
    setOriginalRow(JSON.parse(JSON.stringify(row))); // deep clone
    setEditRow(row);
    onOpen();
  }

  const submitExportForm = async (values: any, actions: any, type: string) => {
    if (type === "excel") setIsUploading(true);

    const parseErrors = (rawMessage: any, fallbackFailures: number) => {
      let errorList: { row: number; message: string }[] = [];
      if (Array.isArray(rawMessage)) {
        errorList = rawMessage.map((msg: any, idx: number) => {
          const strMsg = typeof msg === "string" ? msg : JSON.stringify(msg);
          const rowMatch = strMsg.match(/row(?:\s+number)?(?:\s*:-|\s*:|\s*-|\s+)+(\d+)/i);
          const parsedRow = rowMatch ? parseInt(rowMatch[1], 10) - 1 : idx;
          return {
            row: parsedRow >= 0 ? parsedRow : idx,
            message: strMsg,
          };
        });
      } else if (typeof rawMessage === "string") {
        const lines = rawMessage.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length > 1) {
          errorList = lines.map((line, idx) => {
            const rowMatch = line.match(/row(?:\s+number)?(?:\s*:-|\s*:|\s*-|\s+)+(\d+)/i);
            const parsedRow = rowMatch ? parseInt(rowMatch[1], 10) - 1 : idx;
            return {
              row: parsedRow >= 0 ? parsedRow : idx,
              message: line,
            };
          });
        } else {
          const rowMatch = rawMessage.match(/row(?:\s+number)?(?:\s*:-|\s*:|\s*-|\s+)+(\d+)/i);
          const parsedRow = rowMatch ? parseInt(rowMatch[1], 10) - 1 : 0;
          errorList = [{ row: parsedRow >= 0 ? parsedRow : 0, message: rawMessage }];
        }
      } else if (rawMessage && typeof rawMessage === "object") {
        errorList = [{ row: 0, message: JSON.stringify(rawMessage) }];
      }

      if (errorList.length === 0) {
        errorList = [{ row: 0, message: "Failed to upload excel data" }];
      }

      return {
        errors: errorList,
        failures: Math.max(fallbackFailures, errorList.length),
      };
    };

    try {
      const payload = {
        userToken: "abcxyz",
        data: type === "excel" ? values : [values],
      };

      const response = await axios.post(
        `${url}/exportregister/form/`,
        payload
      );

      if (response.status === 200 && response.data.status === "success") {
        if (type === "excel") {
          const successCount = response.data.data?.success_count || values.length;
          const failureCount = response.data.data?.failure_count || 0;
          const apiErrors = response.data.data?.errors || [];

          setUploadResults({
            success: successCount,
            failures: failureCount,
            errors: apiErrors,
          });
          onStatusOpen();
        } else {
          toast({
            title: "Success",
            description: response.data.message,
            status: "success",
            duration: 5000,
            isClosable: true,
            position: "top-right",
          });
          onClose();
        }
        fetchExportRegisterData();
        actions?.resetForm?.();
      } else {
        if (type === "excel") {
          const { errors, failures } = parseErrors(response.data.message, values.length);
          setUploadResults({
            success: 0,
            failures: failures,
            errors: errors,
          });
          onStatusOpen();
        } else {
          toast({
            title: "Submission failed",
            description: typeof response.data.message === "string" ? response.data.message : "Unexpected server response.",
            status: "error",
            duration: 5000,
            isClosable: true,
            position: "top-right",
          });
        }
      }
    } catch (error: any) {
      console.error("Submit error", error.message);
      if (type === "excel") {
        const rawMsg = error.response?.data?.message || error.message || "An error occurred during upload";
        const { errors, failures } = parseErrors(rawMsg, values.length);
        setUploadResults({
          success: 0,
          failures: failures,
          errors: errors,
        });
        onStatusOpen();
      } else {
        const desc = error?.response?.data?.message;
        toast({
          title: "Error",
          description: Array.isArray(desc) ? desc.join(", ") : (desc || "Something went wrong."),
          status: "error",
          duration: 5000,
          isClosable: true,
          position: "top-right",
        });
      }
    } finally {
      setIsUploading(false);
      actions?.setSubmitting?.(false);
    }
  };

  /* ---------------- Excel Upload ---------------- */

  // const handleFileUpload = async (event: any) => {
  //   console.log("File upload triggered", event.target.files);
  //   const file = event.target.files?.[0];
  //   if (!file) return;

  //   setIsUploading(true);
  //   try {
  //     const data = await importFromExcel(file);
  //     console.log('data',data);
  //     const schema = getExportRegisterValidationSchema(false); // isEdit=false

  //     const validatedData = [];
  //     const validationErrors = [];

  //     for (let i = 0; i < data.length; i++) {
  //       const row = data[i];

  //       // Normalize dates before validation
  //       const normalizedRow: any = {
  //         ...row,
  //         poDate: normalizeDate(row.poDate),
  //         invoiceDate: normalizeDate(row.invoiceDate),
  //         blDate: normalizeDate(row.blDate),
  //         paymentTerms: Number(row.paymentTerms),
  //         dueDate: normalizeDate(row.dueDate) || calculateDueDate(normalizeDate(row.blDate), Number(row.paymentTerms)),
  //       };

  //       // Keep hedgeDeals empty for excel upload
  //       normalizedRow.hedgeDeals = [];

  //       try {
  //         await schema.validate(normalizedRow, { abortEarly: false });
  //         validatedData.push(normalizedRow);
  //       } catch (error: any) {
  //         validationErrors.push({
  //           row: i + 1,
  //           message: error.errors.join(", "),
  //         });
  //       }
  //     }

  //     if (validationErrors.length > 0) {
  //       setUploadResults({
  //         success: validatedData.length,
  //         failures: validationErrors.length,
  //         errors: validationErrors,
  //       });
  //       onStatusOpen();
  //       setIsUploading(false);
  //       return;
  //     }

  //     if (validatedData.length > 0) {
  //       await submitExportForm(validatedData, {}, "excel");
  //     }
  //   } catch (err: any) {
  //     console.error("Excel import failed", err);
  //     setUploadResults({
  //       success: 0,
  //       failures: 0,
  //       errors: [{ row: 0, message: err.message || "Failed to process excel file" }],
  //     });
  //     onStatusOpen();
  //   } finally {
  //     setIsUploading(false);
  //     // Reset input value so same file can be uploaded again if needed
  //     event.target.value = "";
  //   }
  // };





const handleFileUpload = async (event: any) => {
  console.log("File upload triggered", event.target.files);

  const file = event.target.files?.[0];
  if (!file) return;

  setIsUploading(true);

  try {
    const data = await importFromExcel(file);
    console.log("Raw Excel data:", data);

    const schema = getExportRegisterValidationSchema(false);

    const validatedData = [];
    const validationErrors = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];

      const rawExposureType = String(row.exposureType || "").trim().toLowerCase();
      const isForecast = rawExposureType === "forecast";

      let normalizedRow: any;

      if (isForecast) {
        const dueDate = normalizeExcelDate(row.dueDate);
        normalizedRow = {
          ...row,
          exposureType: "forecast",
          poNo: row.poNo ? String(row.poNo).trim() : "",
          poDate: "1999-01-01",
          invoiceDate: "1999-01-01",
          blDate: "1999-01-01",
          dueDate: String(dueDate || ""),
          partyName: row.partyName ? String(row.partyName).trim() : "",
          bank: row.bank ? String(row.bank).trim() : "",
          businessUnit: row.businessUnit ? String(row.businessUnit).trim() : "",
          currency: row.currency ? String(row.currency).trim() : "",
          invoiceNo: row.invoiceNo ? String(row.invoiceNo).trim() : "",
          paymentTerms: 0,
          budgetRate: 0,
          outstandingAmount: 0,
          amount: row.amount !== undefined && row.amount !== null && row.amount !== "" ? Number(row.amount) : "",
          remark: row.remark || "",
          hedgeDeals: [],
        };
      } else {
        const paymentTerms = Number(row.paymentTerms);

        // Convert Excel dates BEFORE validation
        const poDate = normalizeExcelDate(row.poDate);
        const invoiceDate = normalizeExcelDate(row.invoiceDate);
        const blDate = normalizeExcelDate(row.blDate);

        // Use Excel dueDate if provided, otherwise calculate it
        const dueDate = row.dueDate
          ? normalizeExcelDate(row.dueDate)
          : calculateDueDate(blDate, paymentTerms);

        normalizedRow = {
          ...row,
          exposureType: rawExposureType,
          // All dates are now YYYY-MM-DD strings
          poDate: String(poDate),
          invoiceDate: String(invoiceDate),
          blDate: String(blDate),
          dueDate: String(dueDate || ""),

          paymentTerms,

          // Keep empty for Excel upload
          hedgeDeals: [],
        };
      }

      console.log(
        `Row ${i + 1} after conversion:`,
        normalizedRow
      );

      try {
        // Validate ONLY after conversion
        await schema.validate(normalizedRow, {
          abortEarly: false,
        });

        validatedData.push(normalizedRow);
      } catch (error: any) {
        validationErrors.push({
          row: i + 1,
          message: error.errors.join(", "),
        });
      }
    }

    if (validationErrors.length > 0) {
      setUploadResults({
        success: validatedData.length,
        failures: validationErrors.length,
        errors: validationErrors,
      });

      onStatusOpen();
      return;
    }

    if (validatedData.length > 0) {
      console.log("Final data before submit:", validatedData);

      await submitExportForm(
        validatedData,
        {},
        "excel"
      );
    }
  } catch (err: any) {
    console.error("Excel import failed", err);

    setUploadResults({
      success: 0,
      failures: 0,
      errors: [
        {
          row: 0,
          message: err.message || "Failed to process excel file",
        },
      ],
    });

    onStatusOpen();
  } finally {
    setIsUploading(false);

    // Allow same file to be uploaded again
    event.target.value = "";
  }
};




  /* ---------------- Fetch Data ---------------- */

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const rowsPerPage = 10;
  const { viewAsUserId } = store.auth;

  const fetchExportRegisterData = useCallback(async (currentPage = 1) => {
    setLoading(true);
    try {
      const payload: any = {
        userToken: "abcxyz",
        page: currentPage,
        limit: rowsPerPage,
        userId: viewAsUserId,
      };

      if (appliedFilters) {
        payload.filters = {
          ...appliedFilters,
          isFilter: true
        };
      } else {
        payload.filters = false;
      }

      const response = await axios.post(
        `${url}/exportregister/view/`,
        payload
      );

      const result = response.data?.data?.data || [];
      const total = response.data?.data?.total_pages || 1;

      setExportData(result);
      setTotalPages(total);
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  }, [url, rowsPerPage, viewAsUserId, appliedFilters]);

  const handleFilterChange = (e: any) => {
    const { name, value } = e.target;
    setFilterState((prev: any) => ({ ...prev, [name]: value }));
  };

  const applyFilters = () => {
    const hasValue = Object.values(filterState).some(val => val !== "");
    if (hasValue) {
      setAppliedFilters({ ...filterState });
      setPage(1);
    } else {
      setAppliedFilters(null);
    }
  };

  useEffect(() => {
    // Only debounce if there is a search term or if it was cleared
    const delayDebounceFn = setTimeout(() => {
       setAppliedFilters((prev: any) => {
         // If nothing is changed compared to current applied filters, don't trigger
         if (prev?.search === filterState.search) return prev;
         return { ...filterState };
       });
    }, 800);

    return () => clearTimeout(delayDebounceFn);
  }, [filterState.search]);

  const clearFilters = () => {
    setFilterState({
      startDate: "",
      endDate: "",
      exposureType: "",
      search: ""
    });
    setAppliedFilters(null);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchExportRegisterData(newPage);
  };

  const handleDrawerClose = () => {
    setEditRow(null);
    setOriginalRow(null);
    setFormKey((prev) => prev + 1); // 🔥 force remount
    onClose();
  };

  useEffect(() => {
    if (!canView) return;
    fetchExportRegisterData(page);
  }, [viewAsUserId, canView, fetchExportRegisterData, page]); // Initial load only, subsequent loads handled by pagination click

  const handleDownloadAll = async () => {
    setLoading(true);
    try {
      const payload: any = {
        userToken: "abcxyz",
        page: 1,
        limit: 1000000, // Large number to get all records
        userId: viewAsUserId,
      };

      if (appliedFilters) {
        payload.filters = {
          ...appliedFilters,
          isFilter: true
        };
      } else {
        payload.filters = false;
      }

      const response = await axios.post(
        `${url}/exportregister/view/`,
        payload
      );

      const result = response.data?.data?.data || [];
      if (result.length > 0) {
        // Remove unwanted fields before export
        const exportData = result.map(({ _id, __v, userId, hedgeDeals, amountSettledList, ...rest }: any) => rest);

        exportToExcel({
          data: exportData,
          fileName: "export_register_all_data.xlsx",
        });
      } else {
        toast({
          title: "No Data",
          description: "No data available to download",
          status: "info",
          duration: 3000,
          isClosable: true,
          position: "top-right"
        });
      }
    } catch (error) {
      console.error("Download error:", error);
      toast({
        title: "Error",
        description: "Failed to download data",
        status: "error",
        duration: 3000,
        isClosable: true,
        position: "top-right"
      });
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- Delete Handlers ---------------- */

  const handleDeleteClick = (row: any) => {
    setDeleteRowData(row);
    onDeleteOpen();
  };

  const onConfirmDelete = async () => {
    if (!deleteRowData) return;
    setDeleteLoading(true);

    await deleteItem({
      url: `${url}/delup/deleterow/`,
      rowId: deleteRowData.rowId,
      formType: "exportRegister",
      refetch: () => fetchExportRegisterData(page), // Refetch current page
    });

    setDeleteLoading(false);
    onDeleteClose();
    setDeleteRowData(null);
  };

  const ExportRegisterTableColumns = [
  { headerName: "Created On", key: "createdAt" },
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
  // { headerName: "Settlement Rate 1", key: "settlementRate1" },

  { headerName: "P/L in INR", key: "PlInINR" },

  // { headerName: "Advance Allotment", key: "advaceAllotment" },
  // { headerName: "Advance Rate", key: "advanceRate" },
  // { headerName: "Invoice Settlement", key: "invoiceSettlement" },

  { headerName: "Remark", key: "remark" },

  {
    headerName: "Amount Settled",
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
  {
    headerName: "Edit Log",
    key: "editLog",
    type: "component",
    metaData: {
      component: (row: any) => <EditLogDrawer editLog={row.editLog} />,
    },
  },
   {
        headerName: "Actions",
        key: "table-actions",
        type: "table-actions",
        props: {
          row: { minW: 180, textAlign: "center" },
          column: { textAlign: "center" },
        },
      },
];

  return (
    canView ? (
      <>
        <Flex mb={4} justify="flex-end" gap={2}>
           <Button
            leftIcon={<FiFilter />}
            variant={isFilterOpen ? "solid" : "outline"}
            colorScheme="teal"
            onClick={onFilterToggle}
            borderRadius="full"
            size="sm"
          >
            {isFilterOpen ? "Hide Filters" : "Show Filters"}
          </Button>
          {appliedFilters && (
             <Button
             leftIcon={<FiX />}
             variant="ghost"
             colorScheme="red"
             onClick={clearFilters}
             borderRadius="full"
             size="sm"
           >
             Clear All
           </Button>
          )}
        </Flex>

        <Collapse in={isFilterOpen} animateOpacity>
          <Box
            p={5}
            mb={6}
            bg="white"
            rounded="xl"
            border="1px solid"
            borderColor="gray.100"
            shadow="sm"
          >
            <SimpleGrid columns={[1, 2, 3, 4]} spacing={4}>
              <Box>
                <Text fontSize="xs" fontWeight="bold" mb={1} color="gray.500">START DATE</Text>
                <Input
                  size="sm"
                  type="date"
                  name="startDate"
                  value={filterState.startDate}
                  onChange={handleFilterChange}
                  borderRadius="md"
                />
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="bold" mb={1} color="gray.500">END DATE</Text>
                <Input
                  size="sm"
                  type="date"
                  name="endDate"
                  value={filterState.endDate}
                  onChange={handleFilterChange}
                  borderRadius="md"
                />
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="bold" mb={1} color="gray.500">EXPOSURE TYPE</Text>
                <Select
                  size="sm"
                  name="exposureType"
                  value={filterState.exposureType}
                  onChange={handleFilterChange}
                  borderRadius="md"
                  placeholder="All Types"
                >
                  <option value="shipment">Shipment</option>
                  <option value="confirmed_order">Confirmed Order</option>
                  {/* <option value="forecast">Forecast</option> */}
                </Select>
              </Box>
              <Flex align="flex-end">
                <Button
                  leftIcon={<FiSearch />}
                  colorScheme="teal"
                  size="sm"
                  w="full"
                  onClick={applyFilters}
                  borderRadius="md"
                >
                  Apply Filters
                </Button>
              </Flex>
            </SimpleGrid>
          </Box>
        </Collapse>

        <CustomTable
          title="Export Register"
          data={exportData}
          columns={ExportRegisterTableColumns}
          loading={loading}
          actions={{
            search: {
              show: true,
              searchValue: filterState.search,
              onSearchChange: (e: any) => {
                setFilterState((prev: any) => ({ ...prev, search: e.target.value }));
              }
            },

            resetData: {
              show: true,
              function: () => fetchExportRegisterData(1), // Reset to page 1
            },

            exportExcel: {
              show: true,
              label: "Download Sample",
              function: () =>
                exportToExcel({
                  data: dummyExportRegisterData.map(({ hedgeDeals, ...rest }: any) => rest),
                  fileName: "exportregister_sample.xlsx",
                }),
            },

            downloadExcel: {
              show: true,
              label: "Download Data",
              function: handleDownloadAll,
            },

            uploadFile: {
              show: true,
              function: handleFileUpload,
            },

            pagination: {
              show: true,
              currentPage: page,
              totalPages: totalPages,
              onClick: handlePageChange,
            },

            actionBtn: {
              addKey: {
                showAddButton: canAdd,
                function: onOpen,
              },
              editKey: {
                showEditButton: canEdit,
                function: (row: any) => {
                  handleEdit(row);
                  // onOpen();
                },
              },

              deleteKey: {
                showDeleteButton: canDelete,
                function: handleDeleteClick,
              },
            },
          }}
        />

        {/* ---------- Drawer ---------- */}
        <CustomDrawer
          open={isOpen}
          close={handleDrawerClose}
          title="Add Export Entry"
          width="75vw"
          size="xl"
        >
          <ExposureForm
            submitExportForm={submitExportForm}
            key={formKey}
            editData={editRow}
            originalData={originalRow}
            onClose={handleDrawerClose}
          />
        </CustomDrawer>

        <DeleteConfirmationModal
          isOpen={isDeleteOpen}
          onClose={onDeleteClose}
          onConfirm={onConfirmDelete}
          title="Delete Entry"
          description="Are you sure? You can't undo this action afterwards."
          isLoading={deleteLoading}
        />

        <BulkUploadStatusModal
          isOpen={isStatusOpen}
          onClose={onStatusClose}
          results={uploadResults}
          title="Export Register Upload Results"
        />
        {isUploading && <Loader />}
      </>) : <RestrictedAccess />
  );
};

export default ExportRegisterTable;
