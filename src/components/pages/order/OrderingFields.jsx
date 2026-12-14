import { TextField as MuiTextField, Stack } from "@mui/material";
import { MobileDatePicker } from "@mui/x-date-pickers/MobileDatePicker";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { getMinDateOffset } from "../../../services/constant/checkValue";
import { getCustomer } from "../../../services/functions/saveUser";
import useArcanaParamsHook from "../../../services/hooks/useArcanaParamsHook";
import { useDebounceCallback } from "../../../services/hooks/useDebounceCallBack";
import useParamsHook from "../../../services/hooks/useParamsHook";
import {
  useLazyCustomerQuery,
  useLazyTdoQuery,
  useLazyTypeQuery,
  useTypeQuery
} from "../../../services/server/api/arcana/arcanaAPI";
import {
  useLazyOneChargingQuery,
  useOneChargingQuery,
} from "../../../services/server/api/oneChargingAPI";
import {
  setChargingData,
  setTypeData
} from "../../../services/server/slice/valuesSlice";
import AppTextBox from "../../custom/AppTextBox";
import Autocomplete from "../../custom/AutoComplete";

export const OrderingFields = ({ control, errors, watch, setValue }) => {
  const dispatch = useDispatch();
  const [openPicker, setOpenPicker] = useState(false);
  const [openPickerTwo, setOpenPickerTwo] = useState(false);

  const chargingUser = getCustomer();
  const chargingData = useSelector((state) => state.values.chargingData);
  const customerData = useSelector((state) => state.values.customerData);

  const tdoData = useSelector((state) => state.values.tdoData);

  const approveOrdering = useSelector((state) => state.modal.approveOrdering);
  const serveOrdering = useSelector((state) => state.modal.serveOrdering);
  const viewOrdering = useSelector((state) => state.modal.viewOrdering);
  const poOrder = useSelector((state) => state.modal.poOrder);

  const { params: paramsCharging } = useParamsHook();
  const { params: paramsType } = useArcanaParamsHook();

  const [getCharging, { data: chargingFetch }] = useLazyOneChargingQuery();
  const { data: charging } = useOneChargingQuery(paramsCharging);
  const { data: type } = useTypeQuery(paramsType);

  const [getType, { data: typeFetch }] = useLazyTypeQuery();
  const [getTdo, { isFetching: tdoFetch }] = useLazyTdoQuery();

  const [getCustomerArcana, { isFetching: fetchArcanaCustomer }] =
    useLazyCustomerQuery();

  useEffect(() => {
    if (charging?.result?.data) {
      dispatch(setChargingData(charging?.result?.data));
    }
    if (chargingFetch?.result?.data) {
      dispatch(setChargingData(chargingFetch?.result?.data));
    }
  }, [charging, chargingFetch]);

  useEffect(() => {
    if (type?.value?.distributionTypes) {
      dispatch(setTypeData(type?.value?.distributionTypes));
    }
    if (typeFetch?.value?.distributionTypes) {
      dispatch(setTypeData(typeFetch?.value?.distributionTypes));
    }
  }, [type, typeFetch]);

  const handleSearchArcana = useDebounceCallback((searchValue) => {
    getType({
      isActive: true,
      search: searchValue,
    });
  }, 500);

  const handleSearchArcanaCustomer = useDebounceCallback((searchValue) => {
    getCustomerArcana({
      isActive: true,
      search: searchValue,
      PageSize: 100,
      TDOId: watch("tdo")?.id,
    });
  }, 500);

  const autoFillFields = (data) => {
    const mappedData = {
      branch_name: data?.businessName,
      customer_address: `${data?.businessAddress?.houseNumber || ""} ${data?.businessAddress?.streetName || ""} ${data?.businessAddress?.barangayName || ""} ${data?.businessAddress?.city || ""} ${data?.businessAddress?.province || ""}`,
      delivery_address: `${data?.deliveryAddress?.houseNumber || ""} ${data?.deliveryAddress?.streetName || ""} ${data?.deliveryAddress?.barangayName || ""} ${data?.deliveryAddress?.city || ""} ${data?.deliveryAddress?.province || ""}`,
      tin: data?.tinNumber,
      reg_discount: data?.fixedDiscount ? `${data?.fixedDiscount}%` : "",
      sp_discount: data?.specialDiscountPercentage
        ? `${data?.specialDiscountPercentage}%`
        : "",
      spDiscountId: data?.specialDiscountId || null,
      isOneTime: data?.isOneTime || false,
    };
    Object.entries(mappedData).forEach(([key, value]) => setValue(key, value));

    setValue("order", [
      {
        id: new Date(),
        material: null,
        price: "",
        quantity: "",
        selling_price: "",
        remarks: "",
      },
    ]);
  };

  return (
    <Stack
      gap={2}
      display="grid"
      gridTemplateColumns="repeat(3, minmax(250px, 1fr))"
      rowGap={1.5}
      columnGap={2}
      sx={{
        borderRadius: 2,
      }}
    >
      {/* <AppTextBox
        disabled={approveOrdering || viewOrdering || serveOrdering}
        control={control}
        name="order_no"
        label="Order No."
        error={Boolean(errors?.order_no)}
        helperText={errors?.order_no?.message}
      /> */}
      <Autocomplete
        disabled={approveOrdering || viewOrdering || serveOrdering}
        control={control}
        name={"charging"}
        options={
          approveOrdering || viewOrdering ? chargingData : chargingUser || []
        }
        getOptionLabel={(option) => {
          const optName =
            viewOrdering || serveOrdering
              ? option?.name
              : option?.charging_name;
          const optCode =
            viewOrdering || serveOrdering
              ? option?.code
              : option?.charging_code;

          return `${optCode} - ${optName}`;
        }}
        isOptionEqualToValue={(option, value) => option?.id === value?.id}
        onClose={() => {
          getCharging({
            status: "active",
            search: watch("charging")?.charging_name,
          });
          getTdo({
            isActive: "true",
            distributionTypeId: watch("tdo")?.distributionTypeId,
          });
          getCustomerArcana({
            isActive: true,
            PageSize: 100,
            DistriTypeId: watch("tdo")?.distributionTypeId,
            TDOId: watch("tdo")?.id,
          });
        }}
        renderInput={(params) => (
          <MuiTextField
            {...params}
            label="Charging"
            size="small"
            variant="outlined"
            error={Boolean(errors.charging)}
            helperText={errors.charging?.message}
          />
        )}
      />

      <Autocomplete
        disabled={
          approveOrdering ||
          viewOrdering ||
          serveOrdering ||
          watch("charging") === null ||
          watch("tdo") === null
        }
        loading={fetchArcanaCustomer}
        control={control}
        name={"customer"}
        options={
          customerData
          // ?.filter((cust) => cust?.tdoId === watch("tdo")?.id) || []
        }
        getOptionDisabled={(option) => {
          if (!option) return "";
          let statusText = false;

          const isCOD = option?.creditType === null;

          const {
            creditType,
            remainingCredits: c,
            remainingDays: d,
            creditLimit,
            remainingDayAllowance,
            remainingDayLimit,
            remainingCreditLimit,
            remainingCreditAllowance,
          } = option || {};

          console.log(remainingDayAllowance);

          if (isCOD) {
            statusText = false;
          } else if (creditType === "Credit - Days") {
            statusText =
              d <= 0 && remainingDayAllowance <= 0 && remainingDayLimit <= 0
                ? true
                : false;
          } else if (
            creditType === "Regular Credit" ||
            creditType === "Credit - Amount"
          ) {
            const limitReached =
              (c <= 0 &&
                remainingCreditLimit <= 0 &&
                remainingCreditAllowance <= 0) ||
              (creditType === "Regular Credit" &&
                d <= 0 &&
                remainingDayAllowance <= 0 &&
                remainingDayLimit <= 0);
            statusText = limitReached ? true : false;
          }

          return statusText;
        }}
        getOptionLabel={(option) => {
          if (!option) return "";

          const isCOD = option?.creditType === null;

          const {
            creditType,
            remainingCredits: c,
            remainingDays: d,
            creditLimit,
            remainingDayAllowance,
            remainingDayLimit,
            remainingCreditLimit,
            remainingCreditAllowance,
          } = option || {};
          let statusText = "";

          console.log(d)

          if (isCOD) {
            statusText = "COD";
          } else if (creditType === "Credit - Days") {
            statusText =
              d <= 0 && remainingDayAllowance <= 0 && remainingDayLimit <= 0
                ? "Limit Reached"
                : `${d} day(s) left`;
          } else if (
            creditType === "Regular Credit" ||
            creditType === "Credit - Amount"
          ) {
            const limitReached =
              (c <= 0 &&
                remainingCreditLimit <= 0 &&
                remainingCreditAllowance <= 0) ||
              (creditType === "Regular Credit" &&
                d <= 0 &&
                remainingDayAllowance <= 0 &&
                remainingDayLimit <= 0);
            statusText = limitReached
              ? "Limit Reached"
              : creditType === "Regular Credit"
                ? `₱${c <= 0 ? 0 : c?.toLocaleString()} , ${d} day(s) left`
                : `₱${c <= 0 ? 0 : c?.toLocaleString()}`;
          }

          return statusText
            ? `${option?.branchName} - ${statusText}`
            : option?.branchName;
        }}
        isOptionEqualToValue={(option, value) => option?.id === value?.id}
        onKeyUp={(e) => {
          handleSearchArcanaCustomer(e?.target?.value);
        }}
        onClose={async () => {
          autoFillFields(watch("customer"));
        }}
        renderInput={(params) => (
          <MuiTextField
            {...params}
            label="Branch Name"
            size="small"
            variant="outlined"
            error={Boolean(errors.charging)}
            helperText={errors.charging?.message}
          />
        )}
      />

      <Controller
        disabled={approveOrdering || viewOrdering || serveOrdering}
        control={control}
        name="date_needed"
        render={({ field }) => (
          <MobileDatePicker
            disabled={approveOrdering || viewOrdering || serveOrdering}
            disableHighlightToday
            open={openPicker}
            onOpen={() => setOpenPicker(true)}
            onClose={() => {
              setOpenPicker(false);
            }}
            minDate={dayjs().add(getMinDateOffset(), "day")}
            maxDate={dayjs().add(1, "year")}
            label="Date Needed"
            value={field.value}
            closeOnSelect
            onChange={(newValue) => {
              field.onChange(newValue);
              setValue("final_delivery_date", null);
            }}
            slotProps={{
              textField: {
                size: "small",
                InputProps: {
                  style: {
                    fontSize: "12px",
                    paddingTop: "3px",
                    paddingBottom: "3px",

                    borderRadius: "6px",
                  },
                },
                onClick: () =>
                  !approveOrdering && !viewOrdering && setOpenPicker(true),
                error: Boolean(errors?.date_needed),
                helperText: errors?.date_needed?.message,
              },
            }}
          />
        )}
      />
      {poOrder && (
        <Controller
          disabled={
            approveOrdering ||
            viewOrdering ||
            serveOrdering ||
            watch("date_needed") === null
          }
          control={control}
          name="last_date_delivery"
          render={({ field }) => (
            <MobileDatePicker
              disabled={
                approveOrdering ||
                viewOrdering ||
                serveOrdering ||
                watch("date_needed") === null
              }
              disableHighlightToday
              open={openPickerTwo}
              onOpen={() => setOpenPickerTwo(true)}
              onClose={() => setOpenPickerTwo(false)}
              minDate={dayjs(watch("date_needed")).add(1, "day")}
              maxDate={dayjs().add(2, "year")}
              label="Final Delivery Deadline"
              value={field.value}
              onChange={(newValue) => {
                field.onChange(newValue);
              }}
              slotProps={{
                textField: {
                  size: "small",
                  InputProps: {
                    style: {
                      fontSize: "12px",
                      paddingTop: "3px",
                      paddingBottom: "3px",

                      borderRadius: "6px",
                    },
                  },
                  onClick: () =>
                    !approveOrdering &&
                    !viewOrdering &&
                    watch("date_needed") !== null &&
                    setOpenPickerTwo(true),
                  error: Boolean(errors?.date_needed),
                  helperText: errors?.date_needed?.message,
                },
              }}
            />
          )}
        />
      )}
      <AppTextBox
        disabled={true}
        control={control}
        name="branch_name"
        label="Business Name"
        error={Boolean(errors?.branch_name)}
        helperText={errors?.branch_name?.message}
      />

      <AppTextBox
        disabled={true}
        control={control}
        name="tin"
        label="Tin No."
        error={Boolean(errors?.tin)}
        helperText={errors?.tin?.message}
      />
      <AppTextBox
        disabled={true}
        control={control}
        name="reg_discount"
        label="Reg. discount"
        error={Boolean(errors?.reg_discount)}
        helperText={errors?.reg_discount?.message}
      />
      <AppTextBox
        disabled={true}
        control={control}
        name="sp_discount"
        label="Sp. Discount"
        error={Boolean(errors?.sp_discount)}
        helperText={errors?.sp_discount?.message}
      />
      <AppTextBox
        disabled={approveOrdering || viewOrdering || serveOrdering}
        control={control}
        name="po_number"
        label="PO No."
        error={Boolean(errors?.po_number)}
        helperText={errors?.po_number?.message}
      />
      <AppTextBox
        disabled={true}
        control={control}
        name="customer_address"
        label="Customer Address"
        multiline
        error={Boolean(errors?.customer_address)}
        helperText={errors?.customer_address?.message}
        sx={{ gridColumn: "1 / -1" }}
      />
      <AppTextBox
        disabled={true}
        control={control}
        name="delivery_address"
        label="Delivery Address"
        error={Boolean(errors?.delivery_address)}
        helperText={errors?.delivery_address?.message}
        sx={{ gridColumn: "1 / -1" }}
      />
    </Stack>
  );
};
