import { useToast } from "@chakra-ui/react";
import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import CustomTable from "../../../../../config/component/CustomTable/CustomTable";
import RestrictedAccess from "../../../../../config/component/common/RestrictedAccess/RestrictedAccess";
import { usePermission } from "../../../../../config/component/customHooks/usePermission";
import { exportToExcel } from "../../../exportsRegister/component/utils/function";

import store from "../../../../../store/store";

const MTMTable = () => {
  // Permission checks
  const { canView } = usePermission('mtm');


  // const BookingRegisterTableColumns = [
  //   { headerName: "S.No.", key: "sno", props: { row: { textAlign: "center" } } },
  //   { headerName: "Booking Date", key: "bookingDate" },
  //   { headerName: "Deal ID", key: "dealId" },
  //   { headerName: "Exposure Type", key: "exposureType" },
  //   { headerName: "Bank", key: "bank" },
  //   { headerName: "Currency", key: "currency" },
  //   { headerName: "O/S Amount", key: "osAmount" },
  //   { headerName: "Rate Booked", key: "rateBooked" },
  //   { headerName: "Delivery Date From", key: "deliveryDateFrom" },
  //   { headerName: "Delivery Date To", key: "deliveryDateTo" },
  //   { headerName: "Current Fwd. Rate", key: "currentFwdRate" },
  //   { headerName: "MTM in INR", key: "mtmInr" },
  //   {
  //     headerName: "Actions",
  //     key: "table-actions",
  //     type: "table-actions",
  //     props: {
  //       row: { minW: 180, textAlign: "center" },
  //       column: { textAlign: "center" },
  //     },
  //   },
  // ];

const BookingRegisterTableColumns = [
  { headerName: "S.No.", key: "sno", props: { row: { textAlign: "center" } } },

  { headerName: "Booking Date", key: "bookingDate" },

  { headerName: "Deal Ref No.", key: "hedgeDealReferenceNumber" },

  { headerName: "Exposure Type", key: "exposureType" },

  { headerName: "Bank", key: "bank" },

  { headerName: "Business Unit", key: "bussinessUnit" },

  { headerName: "Currency", key: "currency" },

  { headerName: "O/S Amount", key: "outstandingAmount" },

  { headerName: "Rate Booked", key: "hedgeRate" },

  { headerName: "Delivery Date From", key: "dueDateFrom" },

  { headerName: "Delivery Date To", key: "dueDateTo" },

  { headerName: "Current Fwd. Rate", key: "currentForwardRate" },

  { headerName: "MTM in INR", key: "mtmInInr" },

  { headerName: "Created At", key: "createdAt" },

  // {
  //   headerName: "Actions",
  //   key: "table-actions",
  //   type: "table-actions",
  //   props: {
  //     row: { minW: 180, textAlign: "center" },
  //     column: { textAlign: "center" },
  //   },
  // },
];


  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const rowsPerPage = 10;
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const { viewAsUserId } = store.auth;

  const fetchmtmData = useCallback(async (currentPage = 1) => {
    setLoading(true);
    try {
      const baseUrl = process.env.REACT_APP_FX_BASE_URL;
      const response = await axios.post(
        `${baseUrl}/mtmview/view/`,
        { condition: "", page: currentPage, limit: rowsPerPage, userId: viewAsUserId }
      );

      console.log(response)
      const result = response.data?.data?.data || [];
      const total = response.data?.data?.total_pages || 1;
      const withSerial = result.map((item: any, idx: number) => ({
        ...item,
        sno: (currentPage - 1) * rowsPerPage + idx + 1,
      }));
      setData(withSerial);
      setTotalPages(total);
    } catch (error) {
      console.error("Error fetching export register data:", error);
    } finally {
      setLoading(false);
    }
  }, [rowsPerPage, viewAsUserId]);

  const handleDownloadAll = async () => {
    setLoading(true);
    try {
      const baseUrl = process.env.REACT_APP_FX_BASE_URL;
      const response = await axios.post(
        `${baseUrl}/mtmview/view/`,
        { condition: "", page: 1, limit: 1000000, userId: viewAsUserId }
      );
      const result = response.data?.data?.data || [];

      if (result.length > 0) {
        const exportData = result.map(
          ({ _id, __v, userId, rowId, ...rest }: any, idx: number) => ({
            sno: idx + 1,
            ...rest,
          })
        );

        exportToExcel({
          data: exportData,
          fileName: "mtm_data.xlsx",
        });
      } else {
        toast({
          title: "No Data",
          description: "No data available to download",
          status: "info",
          duration: 3000,
          isClosable: true,
          position: "top-right",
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
        position: "top-right",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchmtmData(newPage);
  };

  useEffect(() => {
    fetchmtmData(page);
  }, [viewAsUserId, fetchmtmData, page]);

  return (
    canView ? (
      <>
        <CustomTable
          title="MTM"
          data={data}
          columns={BookingRegisterTableColumns}
          actions={{
            search: { show: false },
            resetData: {
              show: true,
              function: () => fetchmtmData(1), // Reset to page 1
            },
            downloadExcel: {
              show: true,
              label: "Download Data",
              function: handleDownloadAll,
            },
            pagination: {
              show: true,
              onClick: handlePageChange,
              currentPage: page,
              totalPages: totalPages,
            },
            actionBtn: {
              editKey: { showEditButton: false },
              deleteKey: { showDeleteButton: false },
            },
          }}
          loading={loading}
        />
      </>
    ) : <RestrictedAccess />
  );
};

export default MTMTable;
