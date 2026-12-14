import CloseRoundedIcon from "@mui/icons-material/CloseRounded"
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded"
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    IconButton,
    Stack,
    Typography,
} from "@mui/material"

const ConfirmModal = ({
    open,
    onOpenChange,
    onSubmit,
    isSubmitting = false,
    isLoading
}) => {
    return (
        <Dialog
            open={open}
            onClose={() => onOpenChange(false)}
            maxWidth="xs"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    p: 1,
                },
            }}
        >
            <IconButton
                onClick={(e) => {
                    e.stopPropagation()
                    onOpenChange(false)
                }}
                disabled={isSubmitting}
                sx={{
                    position: "absolute",
                    top: 12,
                    right: 12,
                    color: "text.disabled",
                }}
            >
                <CloseRoundedIcon fontSize="small" />
            </IconButton>

            <DialogContent sx={{ pt: 4, pb: 2 }}>
                <Stack spacing={2} alignItems="flex-start" direction="row">
                    <Box
                        sx={{
                            width: 44,
                            height: 44,
                            flexShrink: 0,
                            borderRadius: 2,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            bgcolor: "warning.light",
                            color: "white",
                        }}
                    >
                        <WarningAmberRoundedIcon />
                    </Box>

                    <Stack spacing={0.5}>
                        <Typography variant="h6" fontWeight={600}>
                            Confirm order
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Please double-check the unit price of each product. The ordered price will be considered the final unit price to be used by the Depot Department and reflected on the printed CI.
                        </Typography>
                    </Stack>
                </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
                <Button
                    disabled={isSubmitting}
                    onClick={(e) => {
                        e.stopPropagation()
                        onOpenChange(false)
                    }}
                    color="inherit"
                    sx={{ color: "text.secondary" }}
                >
                    Cancel
                </Button>
                <Button
                    disabled={isLoading}
                    onClick={onSubmit}
                    variant="contained"
                    isLoading={isLoading}
                    disableElevation
                    autoFocus
                    sx={{ borderRadius: 2, px: 2.5 }}
                >
                    {isLoading ? "Submitting" : "Submit"}
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default ConfirmModal