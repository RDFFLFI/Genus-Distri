import { Box, Button, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import GetAppIcon from "@mui/icons-material/GetApp";
import BreadCrumbs from "../../components/custom/BreadCrumbs";
import MobileLoading from "../../components/custom/MobileLoading";
import NoDataFound from "../../components/custom/NoDataFound";
import TableGrid from "../../components/custom/TableGrid";

import DoneAllIcon from "@mui/icons-material/DoneAll";
import LocalPrintshopOutlinedIcon from "@mui/icons-material/LocalPrintshopOutlined";
import { enqueueSnackbar } from "notistack";
import AppDateFilter from "../../components/custom/AppDateFilter";
import AppSearch from "../../components/custom/AppSearch";
import CustomPagination from "../../components/custom/CustomPagination";
import OrderStatusChanger from "../../components/custom/OrderStatusChanger";
import TransactionPrint from "../../components/custom/TransactionPrint";
import "../../components/styles/MasterList.scss";
import { exportHeader } from "../../services/constant/systemConstants";
import { exportExcel } from "../../services/functions/reusableFunctions";
import useParamsHookOrderTaker from "../../services/hooks/useParamsHookOrderTaker";
import {
  useLazyOrderTakerQuery,
  useOrderTakerQuery,
  useServeOrderMutation,
} from "../../services/server/api/orderTakerAPI";
import {
  setOrdering,
  setPrintableModal,
  setServeOrdering
} from "../../services/server/slice/modalSlice";
import {
  resetPrompt
} from "../../services/server/slice/promptSlice";

const OrderTaker = () => {
  const dispatch = useDispatch();

  const [anchorEl, setAnchorEl] = useState(null);
  const [anchorE2, setAnchorE2] = useState(null);

  const filter = useSelector((state) => state.prompt.filter);
  const orders = useSelector((state) => state.prompt.orders);

  const {
    params,
    onStatusChange,
    onPageChange,
    onSelectPage,
    onRowChange,
    onSearchData,
    onFilterChange,
    onReset,
  } = useParamsHookOrderTaker();

  const { data, isLoading, isFetching, isError, isSuccess } =
    useOrderTakerQuery(params);

  const [getOrder, { isLoading: loadingExport }] = useLazyOrderTakerQuery();
  const [serveOrder, { isLoading: loadingServe }] = useServeOrderMutation();

  const header = [
    { value: "regular", label: "Regular" },
    { value: "po", label: "P.O" },
    { value: "consolidated", label: "Consolidated" },
    { value: "consolidated_po", label: "Consolidated P.O" },

    { value: "history", label: "History" },
  ];

  const tableHeader = [
    {
      name: "Mir",
      value: "id",
    },
    {
      name: "Requestor",
      value: "requestor",
      child: "name",
      type: "parent",
    },
    {
      name: "Customer",
      value: "customer",
      child: "name",
      type: "parent",
    },
    {
      name: "Charge to",
      value: "charging",
      child: "name",
      type: "parent",
    },
    {
      name: "Status",
      type: "umdStatus",
      value: "status",
    },
    {
      name: "Date needed",
      value: "date_needed",
      type: "date",
    },
    {
      name: "Date modified",
      value: "updated_at",
      type: "date",
    },
  ];

  if (params.status !== "history") {
    tableHeader.unshift({
      name: "",
      type: "select",
      value: "status",
    });
  }

  const handleServe = async () => {
    const payload = {
      id: orders?.map((items) => items?.id),
    };

    try {
      await serveOrder(payload).unwrap();
      enqueueSnackbar("Order consolidated successfully!", {
        variant: "success",
      });
      dispatch(orderingAPI.util.invalidateTags(["Order"]));
      dispatch(resetModal());
      dispatch(resetPrompt());
    } catch (error) {
      singleError(error, enqueueSnackbar);
    }
  };

  const handleExport = async () => {
    try {
      const res = await getOrder({
        status: params?.status,
        pagination: "none",
        ...(filter ?? { search: "" }),
      }).unwrap();

      await exportExcel(
        res?.result,
        exportHeader,
        header?.find((h) => params?.status === h?.value)?.label,
      );
    } catch (error) {
      enqueueSnackbar("Something went wrong while exporting data", {
        variant: "error",
      });
    }
  };

  return (
    <Box
      display={"flex"}
      flexDirection={"column"}
      mx={2}
      my={2}
      px={1}
      py={1}
      borderRadius={3}
    >
      <BreadCrumbs />

      <Stack
        flexDirection={"row"}
        justifyContent={"space-between"}
        alignItems={"center"}
        marginBottom={2}
      >
        <Typography
          color="text.primary"
          sx={{
            fontSize: "20px",
            fontWeight: "700",
          }}
        >
          Order Taker
        </Typography>
      </Stack>

      <Stack
        flexDirection={"row"}
        justifyContent={"space-between"}
        alignItems={"center"}
        marginBottom={2}
      >
        <OrderStatusChanger
          params={params}
          onStatusChange={(e) => {
            dispatch(resetPrompt([]));
            onStatusChange(e);
          }}
          header={header}
        />
        <Stack flexDirection={"row"} gap={1}>
          <AppDateFilter
            onSearch={onSearchData}
            resetFilter={onReset}
            onFilterChange={onFilterChange}
          />
          <AppSearch onSearch={onSearchData} />
        </Stack>
      </Stack>

      {isFetching ? (
        <MobileLoading />
      ) : isError ? (
        <NoDataFound />
      ) : (
        <TableGrid
          header={tableHeader}
          items={data?.result}
          onSelect={(e, i) => {
            dispatch(setOrdering(i));
            dispatch(setServeOrdering(true));
            dispatch(setPrintableModal(true));
          }}
        />
      )}
      {isSuccess && (
        <Stack flexDirection={"row"} alignItems={"flex-start"} pt={1} gap={1}>
          {orders?.length !== 0 && params?.status === "regular" && (
            <Button
              loading={loadingServe}
              onClick={() => handleServe()}
              variant="contained"
              startIcon={<DoneAllIcon />}
              color="secondary"
              size="small"
            >
              Consolidate Selected
            </Button>
          )}
          {orders?.length !== 0 &&
            (params?.status === "consolidated" ||
              params?.status === "consolidated_po") && (
              <Button
                onClick={() => dispatch(setPrintableModal(true))}
                variant="contained"
                startIcon={<LocalPrintshopOutlinedIcon />}
                color="info"
                size="small"
              >
                Print Selected
              </Button>
            )}
          <Button
            loading={loadingExport}
            onClick={() => handleExport()}
            variant="contained"
            startIcon={<GetAppIcon />}
            color="success"
            size="small"
          >
            Export
          </Button>
        </Stack>
      )}
      {isSuccess && (
        <CustomPagination
          data={data?.result}
          onPageChange={onPageChange}
          onRowChange={onRowChange}
          onChange={onSelectPage}
        />
      )}

      <TransactionPrint />
    </Box>
  );
};

export default OrderTaker;
