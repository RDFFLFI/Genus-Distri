import { Box, Button, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import LibraryAddOutlinedIcon from "@mui/icons-material/LibraryAddOutlined";

import GetAppIcon from "@mui/icons-material/GetApp";
import BreadCrumbs from "../../components/custom/BreadCrumbs";
import MobileLoading from "../../components/custom/MobileLoading";
import NoDataFound from "../../components/custom/NoDataFound";
import TableGrid from "../../components/custom/TableGrid";

import AppPrompt from "../../components/custom/AppPrompt";
import CustomPagination from "../../components/custom/CustomPagination";
import MenuPopper from "../../components/custom/MenuPopper";
import OrderStatusChanger from "../../components/custom/OrderStatusChanger";
import OrderingModal from "../../components/modal/OrderingModal";
import "../../components/styles/MasterList.scss";
import {
  useLazyOrderQuery,
  useOrderQuery
} from "../../services/server/api/orderingAPI";
import {
  setCreateOrdering,
  setOrdering,
  setPoOrder,
  setPrintableModal,
  setUpdateOrdering
} from "../../services/server/slice/modalSlice";
import {
  resetPrompt,
  setViewRemarks
} from "../../services/server/slice/promptSlice";

import { enqueueSnackbar } from "notistack";
import warning from "../../assets/svg/warning.svg";
import AppDateFilter from "../../components/custom/AppDateFilter";
import AppSearch from "../../components/custom/AppSearch";
import MenuOptions from "../../components/custom/MenuOptions";
import TransactionPrint from "../../components/custom/TransactionPrint";
import { exportHeader } from "../../services/constant/systemConstants";
import { exportExcel } from "../../services/functions/reusableFunctions";
import useParamsHookTransaction from "../../services/hooks/useParamsHookTransaction";

const Ordering = () => {
  const dispatch = useDispatch();

  const [anchorEl, setAnchorEl] = useState(null);
  const [anchorE2, setAnchorE2] = useState(null);

  const filter = useSelector((state) => state.prompt.filter);
  const viewRemarks = useSelector((state) => state.prompt.viewRemarks);
  const ordering = useSelector((state) => state.modal.ordering);


  const {
    params,
    onStatusChange,
    onPageChange,
    onSelectPage,
    onRowChange,
    onSearchData,
    onFilterChange,
    onReset
  } = useParamsHookTransaction();

  console.log(params)

  const { data, isLoading, isFetching, isError, isSuccess } =
    useOrderQuery(params);

  const [getOrder, { isLoading: loadingExport }] = useLazyOrderQuery();

  const header = [
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Ready for Consolidation" },
    { value: "all", label: "History" },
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
      name: "Status",
      type: "umdStatus",
      value: "status",
    },

    ...(params.status === "all"
      ? [
        {
          name: "Reason",
          type: "text",
          value: "reason",
        },
      ]
      : []),

    {
      name: "Date ordered",
      value: "date_ordered",
      type: "date",
    },
    {
      name: "Date needed",
      value: "date_needed",
      type: "date",
    },
  ];



  const handleExport = async () => {
    try {
      const res = await getOrder({
        status: params?.status,
        pagination: "none",
        ...(filter ?? { search: "" }),
      }).unwrap();

      console.log('test')

      await exportExcel(
        res?.result,
        exportHeader,
        header?.find((h) => params?.status === h?.value)?.label,
      );
    } catch (error) {
      console.log(error)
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
        marginBottom={1}
      >
        <Typography
          color="text.primary"
          sx={{
            fontSize: "18px",
            fontWeight: "700",
          }}
        >
          Ordering
        </Typography>
        <Button
          sx={{ textTransform: "capitalize" }}
          size="small"
          color="info"
          variant="contained"
          startIcon={<LibraryAddOutlinedIcon />}
          onClick={(e) => {
            setAnchorE2({
              mouseX: e.clientX,
              mouseY: e.clientY,
            });
          }}
        >
          New
        </Button>
      </Stack>

      <Stack
        flexDirection={"row"}
        justifyContent={"space-between"}
        alignItems={"center"}
        marginBottom={2}
      >
        <OrderStatusChanger
          params={params}
          onStatusChange={onStatusChange}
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
          {...(params?.status === "pending"
            ? {
              onSelect: (e, i) => {
                dispatch(setOrdering(i));

                if (i?.status?.toLowerCase() === "return") {
                  dispatch(setViewRemarks(true));
                } else {
                  i?.order_type === "BATCHING" && dispatch(setPoOrder(true));

                  console.log(i);
                  setAnchorEl({
                    mouseX: e.clientX,
                    mouseY: e.clientY,
                  });
                }
              },
            }
            : {
              onSelect: (e, i) => {
                dispatch(setOrdering(i));
                i?.order_type === "BATCHING" && dispatch(setPoOrder(true));

                params?.status === "approved"
                  ? dispatch(setUpdateOrdering(true))
                  : dispatch(setPrintableModal(true));
              },
            })}
        />
      )}
      {isSuccess && params.status === "all" && (
        <Stack flexDirection={"row"} alignItems={"flex-start"} pt={1} gap={1}>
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

      <MenuPopper
        params={params}
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        update={() => {
          setAnchorEl(null);
          dispatch(setUpdateOrdering(true));
        }}
      />

      <OrderingModal />
      {/* <CreateOrderPrompt /> */}
      <TransactionPrint />

      <MenuOptions
        ordering
        anchorEl={anchorE2}
        setAnchorEl={setAnchorE2}
        orderOption={() => {
          dispatch(setCreateOrdering(true));
          setAnchorE2(null);
        }}
        poOrderOption={() => {
          dispatch(setPoOrder(true));
          dispatch(setCreateOrdering(true));
          setAnchorE2(null);
        }}
      />

      <AppPrompt
        open={viewRemarks}
        image={warning}
        title={`Information`}
        message={ordering?.reason}
        confirmButton={`Confirm, update it!`}
        cancelButton={`${params?.status === "active" ? "No, Keep it!" : "Cancel"} `}
        confirmOnClick={() => {
          dispatch(resetPrompt());
          dispatch(setUpdateOrdering(true));
        }}
      />
    </Box>
  );
};

export default Ordering;
