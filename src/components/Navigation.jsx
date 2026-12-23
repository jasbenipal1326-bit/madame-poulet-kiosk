import { AppBar, Badge, Box, Button, IconButton, Toolbar, Typography } from '@mui/material'
import { Link, NavLink } from 'react-router-dom'
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import RestaurantMenuOutlinedIcon from '@mui/icons-material/RestaurantMenuOutlined'

export default function Navigation({ cartCount, darkMode, onToggleTheme, adminMode, onToggleAdmin, onRestoreRemoved, removedCount }) {
    return (
        <AppBar position="sticky" elevation={0} className="app-bar">
            <Toolbar className="app-toolbar">
                <Link to="/" className="brand-link" aria-label="Madame Poulet home">
                    <span className="brand-icon"><RestaurantMenuOutlinedIcon /></span>
                    <span><strong>Madame Poulet</strong><small>SMART CHICKEN KIOSK</small></span>
                </Link>
                <Box component="nav" className="main-navigation" aria-label="Main navigation">
                    <NavLink to="/" end>Menu</NavLink>
                    <NavLink to="/cart">Cart</NavLink>
                    <NavLink to="/history">Order history</NavLink>
                </Box>
                <div className="nav-actions">
                    <Button
                        size="small"
                        variant={adminMode ? 'contained' : 'outlined'}
                        color={adminMode ? 'error' : 'inherit'}
                        className="admin-toggle"
                        onClick={onToggleAdmin}
                        aria-pressed={adminMode}
                    >
                        Admin {adminMode ? 'On' : 'Off'}
                    </Button>
                    <IconButton aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'} onClick={onToggleTheme} color="inherit">
                        {darkMode ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
                    </IconButton>
                    <Button component={Link} to="/cart" variant="contained" className="nav-cart" startIcon={<Badge badgeContent={cartCount} color="secondary"><ShoppingBagOutlinedIcon /></Badge>}>
                        <Typography component="span">Cart</Typography>
                    </Button>
                </div>
            </Toolbar>
        </AppBar>
    )
}
