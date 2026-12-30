import { useState, useEffect, useCallback } from "react";
import { observer } from "mobx-react-lite";
import { Box, useDisclosure, useToast } from "@chakra-ui/react";
import store from "../../../store/store";
import CustomTable from "../../../config/component/CustomTable/CustomTable";
import CustomDrawer from "../../../config/component/Drawer/CustomDrawer";
import DeleteConfirmationModal from "../../../config/component/common/DeleteConfirmationModal/DeleteConfirmationModal";
import AddForm from "./component/AddForm";
import AdminViewDetails from "./component/AdminDetailsView";

const AdminList = observer(() => {
  const { adminStore } = store;
  const toast = useToast();

  const [search, setSearch] = useState("");
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"add" | "view" | "edit">("add");
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();
  const [deleteRowData, setDeleteRowData] = useState<any>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminStore.getAdmins({ search, role: 'admin' });
      // Use response.data if it exists and is an array, otherwise check response itself
      // API structure might be { status: "success", data: [...] }
      const users = Array.isArray(response?.data) ? response.data : (Array.isArray(response) ? response : []);

      // Flatten nested basicDetails for the table
      const formattedData = users.map((user: any) => ({
        ...user,
        ...(user.basicDetails || {}), // Spread basicDetails to top level
      }));

      setData(formattedData);
    } catch (error) {
      console.error("Failed to fetch admins", error);
      // Optional: toast error
    } finally {
      setLoading(false);
    }
  }, [adminStore, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openDrawer = (mode: "add" | "view" | "edit", row?: any) => {
    setDrawerMode(mode);
    setSelectedRow(row);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setSelectedRow(null);
  };

  const handleAfterSubmit = () => {
    closeDrawer();
    fetchData(); // Refresh list after create/update
  };

  const handleDelete = (row: any) => {
    const targetId = row?.userId || row?._id || row?.id;
    if (!targetId) {
      toast({ title: "Error deleting admin", description: "Admin ID not found", status: "error" });
      return;
    }
    setDeleteRowData(row);
    onDeleteOpen();
  };

  const onConfirmDelete = async () => {
    const targetId = deleteRowData?.userId || deleteRowData?._id || deleteRowData?.id;
    if (!targetId) return;

    setDeleteLoading(true);
    try {
      await adminStore.deleteAdmin(targetId);
      toast({ title: "Admin deleted successfully", status: "success" });
      onDeleteClose();
      setDeleteRowData(null);
      fetchData();
    } catch (error: any) {
      toast({ title: "Error deleting admin", description: error?.message || "Something went wrong", status: "error" });
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns = [
    { headerName: "Name", key: "userName" }, // Matches basicDetails.userName
    { headerName: "Email", key: "email" },
    { headerName: "Designation", key: "designation" },
    { headerName: "Actions", type: "table-actions" },
  ];

  return (
    <Box p={2}>
      <CustomTable
        title="Admin Records"
        columns={columns}
        data={data}
        loading={loading}
        serial={{ show: true }}
        actions={{
          actionBtn: {
            addKey: {
              showAddButton: true,
              function: () => openDrawer("add"),
            },
            viewKey: {
              showViewButton: true,
              function: (row: any) => openDrawer("view", row),
            },
            editKey: {
              showEditButton: true,
              function: (row: any) => openDrawer("edit", row),
            },
            deleteKey: {
              showDeleteButton: true,
              function: (row: any) => handleDelete(row),
            },
          },
          search: {
            show: true,
            placeholder: "Search admins...",
            searchValue: search,
            onSearchChange: (e: any) => setSearch(e.target.value),
          },
        }}
      />

      <CustomDrawer
        open={drawerOpen}
        close={closeDrawer}
        title={
          drawerMode === "add"
            ? "Add Admin"
            : drawerMode === "view"
              ? "Admin Details"
              : "Edit Admin"
        }
        width="80vw" // Wider drawer for complex form
      >
        {drawerMode === "add" && (
          <Box p={4}>
            <AddForm onSubmit={handleAfterSubmit} onCancel={closeDrawer} />
          </Box>
        )}

        {drawerMode === "edit" && selectedRow && (
          <Box p={4}>
            <AddForm
              initialData={selectedRow}
              isEdit
              onSubmit={handleAfterSubmit}
              onCancel={closeDrawer}
            />
          </Box>
        )}

        {drawerMode === "view" && selectedRow && (
          <Box p={4}>
            <AdminViewDetails data={selectedRow} />
          </Box>
        )}
      </CustomDrawer>

      <DeleteConfirmationModal
        isOpen={isDeleteOpen}
        onClose={() => {
          if (deleteLoading) return;
          onDeleteClose();
          setDeleteRowData(null);
        }}
        onConfirm={onConfirmDelete}
        title="Delete Admin"
        description={`Are you sure you want to delete ${deleteRowData?.userName || deleteRowData?.username || "this admin"}? You can't undo this action afterwards.`}
        isLoading={deleteLoading}
      />
    </Box>
  );
});

export default AdminList;