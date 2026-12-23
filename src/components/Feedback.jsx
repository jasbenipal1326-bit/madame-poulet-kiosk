import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material'
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined'

export function LoadingState({ label = 'Loading…' }) {
    return <Stack className="loading-state" role="status" aria-live="polite"><CircularProgress /><Typography>{label}</Typography></Stack>
}

export function ErrorMessage({ message, onRetry }) {
    return (
        <Alert severity="error" className="api-alert" action={onRetry ? <Button color="inherit" startIcon={<RefreshOutlinedIcon />} onClick={onRetry}>Retry</Button> : undefined}>
            {message}
        </Alert>
    )
}
