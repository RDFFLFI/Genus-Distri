import { decodeUser } from "../functions/saveUser";

export const filterNavigationByAccess = (navItems, accessPermission) => {
  const cleanedItems = accessPermission?.map((item) => item?.trim());

  const parentCheck = navItems?.filter((items) =>
    items?.permission?.some((p) => cleanedItems?.includes(p)),
  );

  const filterChild = parentCheck?.map((item) => {
    if (item?.children) {
      const filteredChildren = item?.children?.filter((child) =>
        child?.permission?.some((p) => cleanedItems?.includes(p)),
      );
      return { ...item, children: filteredChildren };
    }
    return item;
  });

  return filterChild || [];
};

export const getMinDateOffset = (currentDate = new Date()) => {
  const userData = decodeUser();

  console.log(userData)

  const orderType = userData?.order_type?.code;

  const cutoff = userData?.cut_off?.find(
    (item) => item.name === orderType
  )?.time;

  let cutoffTimeInSeconds = 24 * 3600;

  if (cutoff) {
    const [hour, minute, second = 0] = cutoff.split(":").map(Number);
    cutoffTimeInSeconds = hour * 3600 + minute * 60 + second;
  }

  const currentTimeInSeconds =
    currentDate.getHours() * 3600 +
    currentDate.getMinutes() * 60 +
    currentDate.getSeconds();

  const isPastCutoff = currentTimeInSeconds >= cutoffTimeInSeconds;

  // HRIS: Today before cutoff, Tomorrow after cutoff
  if (orderType === "HRIS" || orderType === "FOOD SOLUTIONS") {
    return isPastCutoff ? 1 : 0;
  }


  // MAIN: +3 before cutoff, +4 after cutoff
  // if (orderType === "TDO") {
  //   return isPastCutoff ? 4 : 3;
  // }

  // Other order types
  return isPastCutoff ? 4 : 3;
};
// export const canUpdateOrder = (dateNeeded, currentDate = new Date()) => {
//   if (!dateNeeded) return false;

//   const userData = decodeUser();
//   const cutoffStr = userData?.cut_off?.[0]?.time;

//   let cutoffHour = 24;
//   let cutoffMinute = 0;
//   let cutoffSecond = 0;

//   if (cutoffStr) {
//     [cutoffHour, cutoffMinute, cutoffSecond = 0] = cutoffStr
//       .split(":")
//       .map(Number);
//   }

//   const targetDate = new Date(dateNeeded);

//   const updateDeadline = new Date(targetDate);
//   updateDeadline.setDate(updateDeadline.getDate() - 3);
//   updateDeadline.setHours(cutoffHour, cutoffMinute, cutoffSecond, 0);

//   return currentDate < updateDeadline;
// };


export const canUpdateOrder = (dateNeeded, currentDate = new Date()) => {
  if (!dateNeeded) return false;

  const userData = decodeUser();
  const orderType = userData?.order_type?.code;

  // same cut-off lookup as getMinDateOffset
  const cutoffStr = userData?.cut_off?.find((item) => item.name === orderType)?.time;

  let cutoffHour = 24, cutoffMinute = 0, cutoffSecond = 0;
  if (cutoffStr) {
    [cutoffHour, cutoffMinute, cutoffSecond = 0] = cutoffStr.split(":").map(Number);
  }

  // same lead days as getMinDateOffset (before cut-off)
  const leadDays = orderType === "HRIS" || orderType === "FOOD SOLUTIONS" ? 0 : 3;

  const updateDeadline = new Date(dateNeeded);
  updateDeadline.setDate(updateDeadline.getDate() - leadDays);
  updateDeadline.setHours(cutoffHour, cutoffMinute, cutoffSecond, 0);

  return currentDate < updateDeadline;
};