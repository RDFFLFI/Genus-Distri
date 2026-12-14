import { ListItemIcon, ListItemText, Menu, MenuItem } from "@mui/material";

import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import AddShoppingCartOutlinedIcon from "@mui/icons-material/AddShoppingCartOutlined";
import FormatListNumberedOutlinedIcon from "@mui/icons-material/FormatListNumberedOutlined";
import ImportExportOutlinedIcon from "@mui/icons-material/ImportExportOutlined";
import { useSelector } from "react-redux";

const MenuOptions = ({
  anchorEl,
  setAnchorEl,
  addOption,
  importOption,
  orderOption,
  poOrderOption,
  ordering = false,
}) => {
  const userData = useSelector((state) => state.auth.userData);
  console.log(userData)
  return (
    <Menu
      open={Boolean(anchorEl)}
      anchorReference="anchorPosition"
      anchorPosition={
        anchorEl ? { top: anchorEl.mouseY, left: anchorEl.mouseX } : undefined
      }
      onClose={() => {
        setAnchorEl(null);
      }}
    >
      {!ordering && (
        <MenuItem onClick={addOption}>
          <ListItemIcon>
            <AddOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Add</ListItemText>
        </MenuItem>
      )}
      {!ordering && (
        <MenuItem onClick={importOption}>
          <ListItemIcon>
            <ImportExportOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Import</ListItemText>
        </MenuItem>
      )}
      {ordering && userData?.order_type?.code !== "HRIS" && (
        <MenuItem onClick={orderOption}>
          <ListItemIcon>
            <AddShoppingCartOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Regular Order</ListItemText>
        </MenuItem>
      )}
      {ordering && (
        <MenuItem onClick={poOrderOption}>
          <ListItemIcon>
            <FormatListNumberedOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>P.O Order</ListItemText>
        </MenuItem>
      )}
    </Menu>
  );
};

export default MenuOptions;
