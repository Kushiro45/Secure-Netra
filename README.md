<p align="center">
<h1 align="center">Harden the Grid - Development README</h1>
</p>

    Status: 🚧 In Active Development 🚧

Project Overview
```
This is the repository for our hackathon project, "Harden the Grid: Cyber Defense for CCTV Infrastructure."

The goal is to build a centralized security platform for monitoring and protecting networked CCTV systems. We are implementing a defense-in-depth strategy that includes real-time threat detection, automated response, and secure access control, all managed through a user-friendly dashboard.
System Architecture

The project is built on a simple, decoupled architecture:

    /backend: A Node.js/Express API that serves as the core of the system. It handles all security logic, user authentication, intrusion detection, and logging.

    /frontend: A React single-page application that provides the user interface. This is the dashboard where admins can view alerts, manage cameras, and monitor system health.

    /mediamtx: A standalone media server that ingests RTSP streams from IP cameras and restream them securely to the frontend.

Tech Stack

    Backend: Node.js, Express.js

    Frontend: React.js, Material-UI (MUI)

    Media Streaming: MediaMTX

    Data Storage: Flat JSON files (acting as a mock database for rapid development).

Key Dev Notes

    Default Admin Login: admin@example.com / password (see backend/users.json).

    Configuration: Camera stream sources are configured in mediamtx/mediamtx.yml.

    Mock Database: All data is stored in .json files in the /backend directory. You can edit these directly to reset or modify application state.


```
Cyber-Challenge-CCTV-Cyber-Warriors
├─ backend
│  ├─ .env_template
│  ├─ abuseipdb-service.js
│  ├─ alerts-service.js
│  ├─ alerts.json
│  ├─ authMiddleware.js
│  ├─ blocklist-service.js
│  ├─ camera-health-service.js
│  ├─ camera-service.js
│  ├─ cameras.json
│  ├─ enterprise-attack.json
│  ├─ ffmpeg.exe
│  ├─ ffplay.exe
│  ├─ ffprobe.exe
│  ├─ geofence-service.js
│  ├─ geofence-settings.json
│  ├─ hash.js
│  ├─ ip-blocklist.json
│  ├─ ip-info-service.js
│  ├─ log-service.js
│  ├─ logs.json
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ server.js
│  ├─ threat-intel-service.js
│  ├─ threat-intel-settings-service.js
│  ├─ threat-intel-settings.json
│  ├─ user-service.js
│  └─ users.json
├─ frontend
│  ├─ .env
│  ├─ .envtemplate
│  ├─ .eslintrc.json
│  ├─ .npmrc
│  ├─ .prettierrc.json
│  ├─ CHANGELOG.md
│  ├─ genezio.yaml
│  ├─ ISSUE_TEMPLATE.md
│  ├─ jsconfig.json
│  ├─ LICENSE.md
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ public
│  │  ├─ apple-icon.png
│  │  ├─ favicon.png
│  │  ├─ index.html
│  │  ├─ manifest.json
│  │  └─ robots.txt
│  ├─ README.md
│  └─ src
│     ├─ apiClient.js
│     ├─ App.js
│     ├─ assets
│     │  ├─ images
│     │  │  ├─ 3409297.jpg
│     │  │  ├─ apple-icon.png
│     │  │  ├─ bg-profile.jpeg
│     │  │  ├─ bg-reset-cover.jpeg
│     │  │  ├─ bg-sign-in-basic.jpeg
│     │  │  ├─ bg-sign-up-cover.jpeg
│     │  │  ├─ bruce-mars.jpg
│     │  │  ├─ favicon.png
│     │  │  ├─ home-decor-1.jpg
│     │  │  ├─ home-decor-2.jpg
│     │  │  ├─ home-decor-3.jpg
│     │  │  ├─ home-decor-4.jpeg
│     │  │  ├─ icons
│     │  │  │  └─ flags
│     │  │  │     ├─ AU.png
│     │  │  │     ├─ BR.png
│     │  │  │     ├─ DE.png
│     │  │  │     ├─ GB.png
│     │  │  │     └─ US.png
│     │  │  ├─ illustrations
│     │  │  │  └─ pattern-tree.svg
│     │  │  ├─ ivana-square.jpg
│     │  │  ├─ kal-visuals-square.jpg
│     │  │  ├─ logo-ct-dark.png
│     │  │  ├─ logo-ct.png
│     │  │  ├─ logos
│     │  │  │  ├─ gray-logos
│     │  │  │  │  ├─ logo-coinbase.svg
│     │  │  │  │  ├─ logo-nasa.svg
│     │  │  │  │  ├─ logo-netflix.svg
│     │  │  │  │  ├─ logo-pinterest.svg
│     │  │  │  │  ├─ logo-spotify.svg
│     │  │  │  │  └─ logo-vodafone.svg
│     │  │  │  ├─ mastercard.png
│     │  │  │  └─ visa.png
│     │  │  ├─ marie.jpg
│     │  │  ├─ small-logos
│     │  │  │  ├─ bootstrap.svg
│     │  │  │  ├─ creative-tim.svg
│     │  │  │  ├─ devto.svg
│     │  │  │  ├─ github.svg
│     │  │  │  ├─ google-webdev.svg
│     │  │  │  ├─ icon-bulb.svg
│     │  │  │  ├─ logo-asana.svg
│     │  │  │  ├─ logo-atlassian.svg
│     │  │  │  ├─ logo-invision.svg
│     │  │  │  ├─ logo-jira.svg
│     │  │  │  ├─ logo-slack.svg
│     │  │  │  ├─ logo-spotify.svg
│     │  │  │  └─ logo-xd.svg
│     │  │  ├─ team-1.jpg
│     │  │  ├─ team-2.jpg
│     │  │  ├─ team-3.jpg
│     │  │  ├─ team-4.jpg
│     │  │  └─ team-5.jpg
│     │  ├─ theme
│     │  │  ├─ base
│     │  │  │  ├─ borders.js
│     │  │  │  ├─ boxShadows.js
│     │  │  │  ├─ breakpoints.js
│     │  │  │  ├─ colors.js
│     │  │  │  ├─ globals.js
│     │  │  │  └─ typography.js
│     │  │  ├─ components
│     │  │  │  ├─ appBar.js
│     │  │  │  ├─ avatar.js
│     │  │  │  ├─ breadcrumbs.js
│     │  │  │  ├─ button
│     │  │  │  │  ├─ contained.js
│     │  │  │  │  ├─ index.js
│     │  │  │  │  ├─ outlined.js
│     │  │  │  │  ├─ root.js
│     │  │  │  │  └─ text.js
│     │  │  │  ├─ buttonBase.js
│     │  │  │  ├─ card
│     │  │  │  │  ├─ cardContent.js
│     │  │  │  │  ├─ cardMedia.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ container.js
│     │  │  │  ├─ dialog
│     │  │  │  │  ├─ dialogActions.js
│     │  │  │  │  ├─ dialogContent.js
│     │  │  │  │  ├─ dialogContentText.js
│     │  │  │  │  ├─ dialogTitle.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ divider.js
│     │  │  │  ├─ flatpickr.js
│     │  │  │  ├─ form
│     │  │  │  │  ├─ autocomplete.js
│     │  │  │  │  ├─ checkbox.js
│     │  │  │  │  ├─ formControlLabel.js
│     │  │  │  │  ├─ formLabel.js
│     │  │  │  │  ├─ input.js
│     │  │  │  │  ├─ inputLabel.js
│     │  │  │  │  ├─ inputOutlined.js
│     │  │  │  │  ├─ radio.js
│     │  │  │  │  ├─ select.js
│     │  │  │  │  ├─ switchButton.js
│     │  │  │  │  └─ textField.js
│     │  │  │  ├─ icon.js
│     │  │  │  ├─ iconButton.js
│     │  │  │  ├─ linearProgress.js
│     │  │  │  ├─ link.js
│     │  │  │  ├─ list
│     │  │  │  │  ├─ index.js
│     │  │  │  │  ├─ listItem.js
│     │  │  │  │  └─ listItemText.js
│     │  │  │  ├─ menu
│     │  │  │  │  ├─ index.js
│     │  │  │  │  └─ menuItem.js
│     │  │  │  ├─ popover.js
│     │  │  │  ├─ sidenav.js
│     │  │  │  ├─ slider.js
│     │  │  │  ├─ stepper
│     │  │  │  │  ├─ index.js
│     │  │  │  │  ├─ step.js
│     │  │  │  │  ├─ stepConnector.js
│     │  │  │  │  ├─ stepIcon.js
│     │  │  │  │  └─ stepLabel.js
│     │  │  │  ├─ svgIcon.js
│     │  │  │  ├─ table
│     │  │  │  │  ├─ tableCell.js
│     │  │  │  │  ├─ tableContainer.js
│     │  │  │  │  └─ tableHead.js
│     │  │  │  ├─ tabs
│     │  │  │  │  ├─ index.js
│     │  │  │  │  └─ tab.js
│     │  │  │  └─ tooltip.js
│     │  │  ├─ functions
│     │  │  │  ├─ boxShadow.js
│     │  │  │  ├─ gradientChartLine.js
│     │  │  │  ├─ hexToRgb.js
│     │  │  │  ├─ linearGradient.js
│     │  │  │  ├─ pxToRem.js
│     │  │  │  └─ rgba.js
│     │  │  ├─ index.js
│     │  │  └─ theme-rtl.js
│     │  └─ theme-dark
│     │     ├─ base
│     │     │  ├─ borders.js
│     │     │  ├─ boxShadows.js
│     │     │  ├─ breakpoints.js
│     │     │  ├─ colors.js
│     │     │  ├─ globals.js
│     │     │  └─ typography.js
│     │     ├─ components
│     │     │  ├─ appBar.js
│     │     │  ├─ avatar.js
│     │     │  ├─ breadcrumbs.js
│     │     │  ├─ button
│     │     │  │  ├─ contained.js
│     │     │  │  ├─ index.js
│     │     │  │  ├─ outlined.js
│     │     │  │  ├─ root.js
│     │     │  │  └─ text.js
│     │     │  ├─ buttonBase.js
│     │     │  ├─ card
│     │     │  │  ├─ cardContent.js
│     │     │  │  ├─ cardMedia.js
│     │     │  │  └─ index.js
│     │     │  ├─ container.js
│     │     │  ├─ dialog
│     │     │  │  ├─ dialogActions.js
│     │     │  │  ├─ dialogContent.js
│     │     │  │  ├─ dialogContentText.js
│     │     │  │  ├─ dialogTitle.js
│     │     │  │  └─ index.js
│     │     │  ├─ divider.js
│     │     │  ├─ form
│     │     │  │  ├─ autocomplete.js
│     │     │  │  ├─ checkbox.js
│     │     │  │  ├─ formControlLabel.js
│     │     │  │  ├─ formLabel.js
│     │     │  │  ├─ input.js
│     │     │  │  ├─ inputLabel.js
│     │     │  │  ├─ inputOutlined.js
│     │     │  │  ├─ radio.js
│     │     │  │  ├─ select.js
│     │     │  │  ├─ switchButton.js
│     │     │  │  └─ textField.js
│     │     │  ├─ icon.js
│     │     │  ├─ iconButton.js
│     │     │  ├─ linearProgress.js
│     │     │  ├─ link.js
│     │     │  ├─ list
│     │     │  │  ├─ index.js
│     │     │  │  ├─ listItem.js
│     │     │  │  └─ listItemText.js
│     │     │  ├─ menu
│     │     │  │  ├─ index.js
│     │     │  │  └─ menuItem.js
│     │     │  ├─ popover.js
│     │     │  ├─ sidenav.js
│     │     │  ├─ slider.js
│     │     │  ├─ stepper
│     │     │  │  ├─ index.js
│     │     │  │  ├─ step.js
│     │     │  │  ├─ stepConnector.js
│     │     │  │  ├─ stepIcon.js
│     │     │  │  └─ stepLabel.js
│     │     │  ├─ svgIcon.js
│     │     │  ├─ table
│     │     │  │  ├─ tableCell.js
│     │     │  │  ├─ tableContainer.js
│     │     │  │  └─ tableHead.js
│     │     │  ├─ tabs
│     │     │  │  ├─ index.js
│     │     │  │  └─ tab.js
│     │     │  └─ tooltip.js
│     │     ├─ functions
│     │     │  ├─ boxShadow.js
│     │     │  ├─ gradientChartLine.js
│     │     │  ├─ hexToRgb.js
│     │     │  ├─ linearGradient.js
│     │     │  ├─ pxToRem.js
│     │     │  └─ rgba.js
│     │     ├─ index.js
│     │     └─ theme-rtl.js
│     ├─ components
│     │  ├─ MDAlert
│     │  │  ├─ index.js
│     │  │  ├─ MDAlertCloseIcon.js
│     │  │  └─ MDAlertRoot.js
│     │  ├─ MDAvatar
│     │  │  ├─ index.js
│     │  │  └─ MDAvatarRoot.js
│     │  ├─ MDBadge
│     │  │  ├─ index.js
│     │  │  └─ MDBadgeRoot.js
│     │  ├─ MDBox
│     │  │  ├─ index.js
│     │  │  └─ MDBoxRoot.js
│     │  ├─ MDButton
│     │  │  ├─ index.js
│     │  │  └─ MDButtonRoot.js
│     │  ├─ MDInput
│     │  │  ├─ index.js
│     │  │  └─ MDInputRoot.js
│     │  ├─ MDPagination
│     │  │  ├─ index.js
│     │  │  └─ MDPaginationItemRoot.js
│     │  ├─ MDProgress
│     │  │  ├─ index.js
│     │  │  └─ MDProgressRoot.js
│     │  ├─ MDSnackbar
│     │  │  ├─ index.js
│     │  │  └─ MDSnackbarIconRoot.js
│     │  ├─ MDTypography
│     │  │  ├─ index.js
│     │  │  └─ MDTypographyRoot.js
│     │  └─ ProtectedRoute
│     │     └─ index.js
│     ├─ context
│     │  ├─ index.js
│     │  └─ NotificationContext.js
│     ├─ examples
│     │  ├─ Breadcrumbs
│     │  │  └─ index.js
│     │  ├─ Cards
│     │  │  ├─ BlogCards
│     │  │  │  └─ SimpleBlogCard
│     │  │  │     └─ index.js
│     │  │  ├─ InfoCards
│     │  │  │  ├─ DefaultInfoCard
│     │  │  │  │  └─ index.js
│     │  │  │  └─ ProfileInfoCard
│     │  │  │     └─ index.js
│     │  │  ├─ MasterCard
│     │  │  │  └─ index.js
│     │  │  ├─ ProjectCards
│     │  │  │  └─ DefaultProjectCard
│     │  │  │     └─ index.js
│     │  │  └─ StatisticsCards
│     │  │     └─ ComplexStatisticsCard
│     │  │        └─ index.js
│     │  ├─ Charts
│     │  │  ├─ BarCharts
│     │  │  │  ├─ HorizontalBarChart
│     │  │  │  │  ├─ configs
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ ReportsBarChart
│     │  │  │  │  ├─ configs
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  └─ VerticalBarChart
│     │  │  │     ├─ configs
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ BubbleChart
│     │  │  │  ├─ configs
│     │  │  │  │  └─ index.js
│     │  │  │  └─ index.js
│     │  │  ├─ DoughnutCharts
│     │  │  │  └─ DefaultDoughnutChart
│     │  │  │     ├─ configs
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ LineCharts
│     │  │  │  ├─ DefaultLineChart
│     │  │  │  │  ├─ configs
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ GradientLineChart
│     │  │  │  │  ├─ configs
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ ProgressLineChart
│     │  │  │  │  ├─ config
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  └─ ReportsLineChart
│     │  │  │     ├─ configs
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ MixedChart
│     │  │  │  ├─ configs
│     │  │  │  │  └─ index.js
│     │  │  │  └─ index.js
│     │  │  ├─ PieChart
│     │  │  │  ├─ configs
│     │  │  │  │  └─ index.js
│     │  │  │  └─ index.js
│     │  │  ├─ PolarChart
│     │  │  │  ├─ configs
│     │  │  │  │  └─ index.js
│     │  │  │  └─ index.js
│     │  │  └─ RadarChart
│     │  │     ├─ configs
│     │  │     │  └─ index.js
│     │  │     └─ index.js
│     │  ├─ Configurator
│     │  │  ├─ ConfiguratorRoot.js
│     │  │  └─ index.js
│     │  ├─ Footer
│     │  │  └─ index.js
│     │  ├─ Items
│     │  │  └─ NotificationItem
│     │  │     ├─ index.js
│     │  │     └─ styles.js
│     │  ├─ LayoutContainers
│     │  │  ├─ DashboardLayout
│     │  │  │  └─ index.js
│     │  │  └─ PageLayout
│     │  │     └─ index.js
│     │  ├─ Lists
│     │  │  └─ ProfilesList
│     │  │     └─ index.js
│     │  ├─ Navbars
│     │  │  ├─ DashboardNavbar
│     │  │  │  ├─ index.js
│     │  │  │  └─ styles.js
│     │  │  └─ DefaultNavbar
│     │  │     ├─ DefaultNavbarLink.js
│     │  │     ├─ DefaultNavbarMobile.js
│     │  │     └─ index.js
│     │  ├─ Sidenav
│     │  │  ├─ index.js
│     │  │  ├─ SidenavCollapse.js
│     │  │  ├─ SidenavRoot.js
│     │  │  └─ styles
│     │  │     ├─ sidenav.js
│     │  │     └─ sidenavCollapse.js
│     │  ├─ Tables
│     │  │  └─ DataTable
│     │  │     ├─ DataTableBodyCell.js
│     │  │     ├─ DataTableHeadCell.js
│     │  │     └─ index.js
│     │  └─ Timeline
│     │     ├─ context
│     │     │  └─ index.js
│     │     ├─ TimelineItem
│     │     │  ├─ index.js
│     │     │  └─ styles.js
│     │     └─ TimelineList
│     │        └─ index.js
│     ├─ index.js
│     ├─ layouts
│     │  ├─ attack-simulation
│     │  │  ├─ components
│     │  │  │  ├─ AttackControls.js
│     │  │  │  ├─ LiveSecurityLog.js
│     │  │  │  ├─ RealtimeBlocklist.js
│     │  │  │  └─ TechniqueDetailModal.js
│     │  │  └─ index.js
│     │  ├─ authentication
│     │  │  ├─ components
│     │  │  │  ├─ BasicLayout
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ CoverLayout
│     │  │  │  │  └─ index.js
│     │  │  │  └─ Footer
│     │  │  │     └─ index.js
│     │  │  ├─ reset-password
│     │  │  │  └─ cover
│     │  │  │     └─ index.js
│     │  │  ├─ sign-in
│     │  │  │  └─ index.js
│     │  │  └─ sign-up
│     │  │     └─ index.js
│     │  ├─ billing
│     │  │  ├─ components
│     │  │  │  ├─ Bill
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ BillingInformation
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ Invoice
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ Invoices
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ PaymentMethod
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ Transaction
│     │  │  │  │  └─ index.js
│     │  │  │  └─ Transactions
│     │  │  │     └─ index.js
│     │  │  └─ index.js
│     │  ├─ blocklist
│     │  │  ├─ countries.js
│     │  │  ├─ data
│     │  │  │  └─ blocklistTableData.js
│     │  │  └─ index.js
│     │  ├─ dashboard
│     │  │  ├─ components
│     │  │  │  ├─ CameraHealth
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ CameraView
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ OrdersOverview
│     │  │  │  │  └─ index.js
│     │  │  │  └─ Projects
│     │  │  │     ├─ data
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ data
│     │  │  │  ├─ reportsBarChartData.js
│     │  │  │  └─ reportsLineChartData.js
│     │  │  └─ index.js
│     │  ├─ notifications
│     │  │  └─ index.js
│     │  ├─ profile
│     │  │  ├─ components
│     │  │  │  ├─ Header
│     │  │  │  │  └─ index.js
│     │  │  │  └─ PlatformSettings
│     │  │  │     └─ index.js
│     │  │  ├─ data
│     │  │  │  └─ profilesListData.js
│     │  │  └─ index.js
│     │  ├─ rtl
│     │  │  ├─ components
│     │  │  │  ├─ OrdersOverview
│     │  │  │  │  └─ index.js
│     │  │  │  └─ Projects
│     │  │  │     ├─ data
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ data
│     │  │  │  ├─ reportsBarChartData.js
│     │  │  │  └─ reportsLineChartData.js
│     │  │  └─ index.js
│     │  ├─ security
│     │  │  └─ index.js
│     │  ├─ tables
│     │  │  ├─ data
│     │  │  │  ├─ authorsTableData.js
│     │  │  │  └─ projectsTableData.js
│     │  │  └─ index.js
│     │  ├─ threatlibrary
│     │  │  ├─ components
│     │  │  │  ├─ DescriptionParser
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ TacticColumn
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ TechniqueCard
│     │  │  │  │  └─ index.js
│     │  │  │  └─ ThreatIntelSettings
│     │  │  │     └─ index.js
│     │  │  └─ index.js
│     │  └─ usermanagement
│     │     ├─ data
│     │     │  └─ usersTableData.js
│     │     └─ index.js
│     └─ routes.js
├─ mediamtx
│  ├─ 1server.crt
│  ├─ 1server.key
│  ├─ mediamtx.exe
│  ├─ mediamtx.yml
│  ├─ server.crt
│  └─ server.key
├─ package-lock.json
├─ README.md
└─ yarn.lock

```
```
Cyber-Challenge-CCTV-Cyber-Warriors
├─ backend
│  ├─ .env_template
│  ├─ abuseipdb-service.js
│  ├─ alerts-service.js
│  ├─ alerts.json
│  ├─ authMiddleware.js
│  ├─ blocklist-service.js
│  ├─ camera-health-service.js
│  ├─ camera-service.js
│  ├─ cameras.json
│  ├─ enterprise-attack.json
│  ├─ ffmpeg.exe
│  ├─ ffplay.exe
│  ├─ ffprobe.exe
│  ├─ geofence-service.js
│  ├─ geofence-settings.json
│  ├─ hash.js
│  ├─ ip-blocklist.json
│  ├─ ip-info-service.js
│  ├─ log-service.js
│  ├─ logs.json
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ server.js
│  ├─ threat-intel-service.js
│  ├─ threat-intel-settings-service.js
│  ├─ threat-intel-settings.json
│  ├─ user-service.js
│  └─ users.json
├─ frontend
│  ├─ .env
│  ├─ .envtemplate
│  ├─ .eslintrc.json
│  ├─ .npmrc
│  ├─ .prettierrc.json
│  ├─ CHANGELOG.md
│  ├─ genezio.yaml
│  ├─ ISSUE_TEMPLATE.md
│  ├─ jsconfig.json
│  ├─ LICENSE.md
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ public
│  │  ├─ apple-icon.png
│  │  ├─ favicon.png
│  │  ├─ index.html
│  │  ├─ manifest.json
│  │  └─ robots.txt
│  ├─ README.md
│  └─ src
│     ├─ apiClient.js
│     ├─ App.js
│     ├─ assets
│     │  ├─ images
│     │  │  ├─ 3409297.jpg
│     │  │  ├─ apple-icon.png
│     │  │  ├─ bg-profile.jpeg
│     │  │  ├─ bg-reset-cover.jpeg
│     │  │  ├─ bg-sign-in-basic.jpeg
│     │  │  ├─ bg-sign-up-cover.jpeg
│     │  │  ├─ bruce-mars.jpg
│     │  │  ├─ favicon.png
│     │  │  ├─ home-decor-1.jpg
│     │  │  ├─ home-decor-2.jpg
│     │  │  ├─ home-decor-3.jpg
│     │  │  ├─ home-decor-4.jpeg
│     │  │  ├─ icons
│     │  │  │  └─ flags
│     │  │  │     ├─ AU.png
│     │  │  │     ├─ BR.png
│     │  │  │     ├─ DE.png
│     │  │  │     ├─ GB.png
│     │  │  │     └─ US.png
│     │  │  ├─ illustrations
│     │  │  │  └─ pattern-tree.svg
│     │  │  ├─ ivana-square.jpg
│     │  │  ├─ kal-visuals-square.jpg
│     │  │  ├─ logo-ct-dark.png
│     │  │  ├─ logo-ct.png
│     │  │  ├─ logos
│     │  │  │  ├─ gray-logos
│     │  │  │  │  ├─ logo-coinbase.svg
│     │  │  │  │  ├─ logo-nasa.svg
│     │  │  │  │  ├─ logo-netflix.svg
│     │  │  │  │  ├─ logo-pinterest.svg
│     │  │  │  │  ├─ logo-spotify.svg
│     │  │  │  │  └─ logo-vodafone.svg
│     │  │  │  ├─ mastercard.png
│     │  │  │  └─ visa.png
│     │  │  ├─ marie.jpg
│     │  │  ├─ small-logos
│     │  │  │  ├─ bootstrap.svg
│     │  │  │  ├─ creative-tim.svg
│     │  │  │  ├─ devto.svg
│     │  │  │  ├─ github.svg
│     │  │  │  ├─ google-webdev.svg
│     │  │  │  ├─ icon-bulb.svg
│     │  │  │  ├─ logo-asana.svg
│     │  │  │  ├─ logo-atlassian.svg
│     │  │  │  ├─ logo-invision.svg
│     │  │  │  ├─ logo-jira.svg
│     │  │  │  ├─ logo-slack.svg
│     │  │  │  ├─ logo-spotify.svg
│     │  │  │  └─ logo-xd.svg
│     │  │  ├─ team-1.jpg
│     │  │  ├─ team-2.jpg
│     │  │  ├─ team-3.jpg
│     │  │  ├─ team-4.jpg
│     │  │  └─ team-5.jpg
│     │  ├─ theme
│     │  │  ├─ base
│     │  │  │  ├─ borders.js
│     │  │  │  ├─ boxShadows.js
│     │  │  │  ├─ breakpoints.js
│     │  │  │  ├─ colors.js
│     │  │  │  ├─ globals.js
│     │  │  │  └─ typography.js
│     │  │  ├─ components
│     │  │  │  ├─ appBar.js
│     │  │  │  ├─ avatar.js
│     │  │  │  ├─ breadcrumbs.js
│     │  │  │  ├─ button
│     │  │  │  │  ├─ contained.js
│     │  │  │  │  ├─ index.js
│     │  │  │  │  ├─ outlined.js
│     │  │  │  │  ├─ root.js
│     │  │  │  │  └─ text.js
│     │  │  │  ├─ buttonBase.js
│     │  │  │  ├─ card
│     │  │  │  │  ├─ cardContent.js
│     │  │  │  │  ├─ cardMedia.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ container.js
│     │  │  │  ├─ dialog
│     │  │  │  │  ├─ dialogActions.js
│     │  │  │  │  ├─ dialogContent.js
│     │  │  │  │  ├─ dialogContentText.js
│     │  │  │  │  ├─ dialogTitle.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ divider.js
│     │  │  │  ├─ flatpickr.js
│     │  │  │  ├─ form
│     │  │  │  │  ├─ autocomplete.js
│     │  │  │  │  ├─ checkbox.js
│     │  │  │  │  ├─ formControlLabel.js
│     │  │  │  │  ├─ formLabel.js
│     │  │  │  │  ├─ input.js
│     │  │  │  │  ├─ inputLabel.js
│     │  │  │  │  ├─ inputOutlined.js
│     │  │  │  │  ├─ radio.js
│     │  │  │  │  ├─ select.js
│     │  │  │  │  ├─ switchButton.js
│     │  │  │  │  └─ textField.js
│     │  │  │  ├─ icon.js
│     │  │  │  ├─ iconButton.js
│     │  │  │  ├─ linearProgress.js
│     │  │  │  ├─ link.js
│     │  │  │  ├─ list
│     │  │  │  │  ├─ index.js
│     │  │  │  │  ├─ listItem.js
│     │  │  │  │  └─ listItemText.js
│     │  │  │  ├─ menu
│     │  │  │  │  ├─ index.js
│     │  │  │  │  └─ menuItem.js
│     │  │  │  ├─ popover.js
│     │  │  │  ├─ sidenav.js
│     │  │  │  ├─ slider.js
│     │  │  │  ├─ stepper
│     │  │  │  │  ├─ index.js
│     │  │  │  │  ├─ step.js
│     │  │  │  │  ├─ stepConnector.js
│     │  │  │  │  ├─ stepIcon.js
│     │  │  │  │  └─ stepLabel.js
│     │  │  │  ├─ svgIcon.js
│     │  │  │  ├─ table
│     │  │  │  │  ├─ tableCell.js
│     │  │  │  │  ├─ tableContainer.js
│     │  │  │  │  └─ tableHead.js
│     │  │  │  ├─ tabs
│     │  │  │  │  ├─ index.js
│     │  │  │  │  └─ tab.js
│     │  │  │  └─ tooltip.js
│     │  │  ├─ functions
│     │  │  │  ├─ boxShadow.js
│     │  │  │  ├─ gradientChartLine.js
│     │  │  │  ├─ hexToRgb.js
│     │  │  │  ├─ linearGradient.js
│     │  │  │  ├─ pxToRem.js
│     │  │  │  └─ rgba.js
│     │  │  ├─ index.js
│     │  │  └─ theme-rtl.js
│     │  └─ theme-dark
│     │     ├─ base
│     │     │  ├─ borders.js
│     │     │  ├─ boxShadows.js
│     │     │  ├─ breakpoints.js
│     │     │  ├─ colors.js
│     │     │  ├─ globals.js
│     │     │  └─ typography.js
│     │     ├─ components
│     │     │  ├─ appBar.js
│     │     │  ├─ avatar.js
│     │     │  ├─ breadcrumbs.js
│     │     │  ├─ button
│     │     │  │  ├─ contained.js
│     │     │  │  ├─ index.js
│     │     │  │  ├─ outlined.js
│     │     │  │  ├─ root.js
│     │     │  │  └─ text.js
│     │     │  ├─ buttonBase.js
│     │     │  ├─ card
│     │     │  │  ├─ cardContent.js
│     │     │  │  ├─ cardMedia.js
│     │     │  │  └─ index.js
│     │     │  ├─ container.js
│     │     │  ├─ dialog
│     │     │  │  ├─ dialogActions.js
│     │     │  │  ├─ dialogContent.js
│     │     │  │  ├─ dialogContentText.js
│     │     │  │  ├─ dialogTitle.js
│     │     │  │  └─ index.js
│     │     │  ├─ divider.js
│     │     │  ├─ form
│     │     │  │  ├─ autocomplete.js
│     │     │  │  ├─ checkbox.js
│     │     │  │  ├─ formControlLabel.js
│     │     │  │  ├─ formLabel.js
│     │     │  │  ├─ input.js
│     │     │  │  ├─ inputLabel.js
│     │     │  │  ├─ inputOutlined.js
│     │     │  │  ├─ radio.js
│     │     │  │  ├─ select.js
│     │     │  │  ├─ switchButton.js
│     │     │  │  └─ textField.js
│     │     │  ├─ icon.js
│     │     │  ├─ iconButton.js
│     │     │  ├─ linearProgress.js
│     │     │  ├─ link.js
│     │     │  ├─ list
│     │     │  │  ├─ index.js
│     │     │  │  ├─ listItem.js
│     │     │  │  └─ listItemText.js
│     │     │  ├─ menu
│     │     │  │  ├─ index.js
│     │     │  │  └─ menuItem.js
│     │     │  ├─ popover.js
│     │     │  ├─ sidenav.js
│     │     │  ├─ slider.js
│     │     │  ├─ stepper
│     │     │  │  ├─ index.js
│     │     │  │  ├─ step.js
│     │     │  │  ├─ stepConnector.js
│     │     │  │  ├─ stepIcon.js
│     │     │  │  └─ stepLabel.js
│     │     │  ├─ svgIcon.js
│     │     │  ├─ table
│     │     │  │  ├─ tableCell.js
│     │     │  │  ├─ tableContainer.js
│     │     │  │  └─ tableHead.js
│     │     │  ├─ tabs
│     │     │  │  ├─ index.js
│     │     │  │  └─ tab.js
│     │     │  └─ tooltip.js
│     │     ├─ functions
│     │     │  ├─ boxShadow.js
│     │     │  ├─ gradientChartLine.js
│     │     │  ├─ hexToRgb.js
│     │     │  ├─ linearGradient.js
│     │     │  ├─ pxToRem.js
│     │     │  └─ rgba.js
│     │     ├─ index.js
│     │     └─ theme-rtl.js
│     ├─ components
│     │  ├─ MDAlert
│     │  │  ├─ index.js
│     │  │  ├─ MDAlertCloseIcon.js
│     │  │  └─ MDAlertRoot.js
│     │  ├─ MDAvatar
│     │  │  ├─ index.js
│     │  │  └─ MDAvatarRoot.js
│     │  ├─ MDBadge
│     │  │  ├─ index.js
│     │  │  └─ MDBadgeRoot.js
│     │  ├─ MDBox
│     │  │  ├─ index.js
│     │  │  └─ MDBoxRoot.js
│     │  ├─ MDButton
│     │  │  ├─ index.js
│     │  │  └─ MDButtonRoot.js
│     │  ├─ MDInput
│     │  │  ├─ index.js
│     │  │  └─ MDInputRoot.js
│     │  ├─ MDPagination
│     │  │  ├─ index.js
│     │  │  └─ MDPaginationItemRoot.js
│     │  ├─ MDProgress
│     │  │  ├─ index.js
│     │  │  └─ MDProgressRoot.js
│     │  ├─ MDSnackbar
│     │  │  ├─ index.js
│     │  │  └─ MDSnackbarIconRoot.js
│     │  ├─ MDTypography
│     │  │  ├─ index.js
│     │  │  └─ MDTypographyRoot.js
│     │  └─ ProtectedRoute
│     │     └─ index.js
│     ├─ context
│     │  ├─ index.js
│     │  └─ NotificationContext.js
│     ├─ examples
│     │  ├─ Breadcrumbs
│     │  │  └─ index.js
│     │  ├─ Cards
│     │  │  ├─ BlogCards
│     │  │  │  └─ SimpleBlogCard
│     │  │  │     └─ index.js
│     │  │  ├─ InfoCards
│     │  │  │  ├─ DefaultInfoCard
│     │  │  │  │  └─ index.js
│     │  │  │  └─ ProfileInfoCard
│     │  │  │     └─ index.js
│     │  │  ├─ MasterCard
│     │  │  │  └─ index.js
│     │  │  ├─ ProjectCards
│     │  │  │  └─ DefaultProjectCard
│     │  │  │     └─ index.js
│     │  │  └─ StatisticsCards
│     │  │     └─ ComplexStatisticsCard
│     │  │        └─ index.js
│     │  ├─ Charts
│     │  │  ├─ BarCharts
│     │  │  │  ├─ HorizontalBarChart
│     │  │  │  │  ├─ configs
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ ReportsBarChart
│     │  │  │  │  ├─ configs
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  └─ VerticalBarChart
│     │  │  │     ├─ configs
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ BubbleChart
│     │  │  │  ├─ configs
│     │  │  │  │  └─ index.js
│     │  │  │  └─ index.js
│     │  │  ├─ DoughnutCharts
│     │  │  │  └─ DefaultDoughnutChart
│     │  │  │     ├─ configs
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ LineCharts
│     │  │  │  ├─ DefaultLineChart
│     │  │  │  │  ├─ configs
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ GradientLineChart
│     │  │  │  │  ├─ configs
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ ProgressLineChart
│     │  │  │  │  ├─ config
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  └─ ReportsLineChart
│     │  │  │     ├─ configs
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ MixedChart
│     │  │  │  ├─ configs
│     │  │  │  │  └─ index.js
│     │  │  │  └─ index.js
│     │  │  ├─ PieChart
│     │  │  │  ├─ configs
│     │  │  │  │  └─ index.js
│     │  │  │  └─ index.js
│     │  │  ├─ PolarChart
│     │  │  │  ├─ configs
│     │  │  │  │  └─ index.js
│     │  │  │  └─ index.js
│     │  │  └─ RadarChart
│     │  │     ├─ configs
│     │  │     │  └─ index.js
│     │  │     └─ index.js
│     │  ├─ Configurator
│     │  │  ├─ ConfiguratorRoot.js
│     │  │  └─ index.js
│     │  ├─ Footer
│     │  │  └─ index.js
│     │  ├─ Items
│     │  │  └─ NotificationItem
│     │  │     ├─ index.js
│     │  │     └─ styles.js
│     │  ├─ LayoutContainers
│     │  │  ├─ DashboardLayout
│     │  │  │  └─ index.js
│     │  │  └─ PageLayout
│     │  │     └─ index.js
│     │  ├─ Lists
│     │  │  └─ ProfilesList
│     │  │     └─ index.js
│     │  ├─ Navbars
│     │  │  ├─ DashboardNavbar
│     │  │  │  ├─ index.js
│     │  │  │  └─ styles.js
│     │  │  └─ DefaultNavbar
│     │  │     ├─ DefaultNavbarLink.js
│     │  │     ├─ DefaultNavbarMobile.js
│     │  │     └─ index.js
│     │  ├─ Sidenav
│     │  │  ├─ index.js
│     │  │  ├─ SidenavCollapse.js
│     │  │  ├─ SidenavRoot.js
│     │  │  └─ styles
│     │  │     ├─ sidenav.js
│     │  │     └─ sidenavCollapse.js
│     │  ├─ Tables
│     │  │  └─ DataTable
│     │  │     ├─ DataTableBodyCell.js
│     │  │     ├─ DataTableHeadCell.js
│     │  │     └─ index.js
│     │  └─ Timeline
│     │     ├─ context
│     │     │  └─ index.js
│     │     ├─ TimelineItem
│     │     │  ├─ index.js
│     │     │  └─ styles.js
│     │     └─ TimelineList
│     │        └─ index.js
│     ├─ index.js
│     ├─ layouts
│     │  ├─ attack-simulation
│     │  │  ├─ components
│     │  │  │  ├─ AttackControls.js
│     │  │  │  ├─ LiveSecurityLog.js
│     │  │  │  ├─ RealtimeBlocklist.js
│     │  │  │  └─ TechniqueDetailModal.js
│     │  │  └─ index.js
│     │  ├─ authentication
│     │  │  ├─ components
│     │  │  │  ├─ BasicLayout
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ CoverLayout
│     │  │  │  │  └─ index.js
│     │  │  │  └─ Footer
│     │  │  │     └─ index.js
│     │  │  ├─ reset-password
│     │  │  │  └─ cover
│     │  │  │     └─ index.js
│     │  │  ├─ sign-in
│     │  │  │  └─ index.js
│     │  │  └─ sign-up
│     │  │     └─ index.js
│     │  ├─ billing
│     │  │  ├─ components
│     │  │  │  ├─ Bill
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ BillingInformation
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ Invoice
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ Invoices
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ PaymentMethod
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ Transaction
│     │  │  │  │  └─ index.js
│     │  │  │  └─ Transactions
│     │  │  │     └─ index.js
│     │  │  └─ index.js
│     │  ├─ blocklist
│     │  │  ├─ countries.js
│     │  │  ├─ data
│     │  │  │  └─ blocklistTableData.js
│     │  │  └─ index.js
│     │  ├─ dashboard
│     │  │  ├─ components
│     │  │  │  ├─ CameraHealth
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ CameraView
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ OrdersOverview
│     │  │  │  │  └─ index.js
│     │  │  │  └─ Projects
│     │  │  │     ├─ data
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ data
│     │  │  │  ├─ reportsBarChartData.js
│     │  │  │  └─ reportsLineChartData.js
│     │  │  └─ index.js
│     │  ├─ notifications
│     │  │  └─ index.js
│     │  ├─ profile
│     │  │  ├─ components
│     │  │  │  ├─ Header
│     │  │  │  │  └─ index.js
│     │  │  │  └─ PlatformSettings
│     │  │  │     └─ index.js
│     │  │  ├─ data
│     │  │  │  └─ profilesListData.js
│     │  │  └─ index.js
│     │  ├─ rtl
│     │  │  ├─ components
│     │  │  │  ├─ OrdersOverview
│     │  │  │  │  └─ index.js
│     │  │  │  └─ Projects
│     │  │  │     ├─ data
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ data
│     │  │  │  ├─ reportsBarChartData.js
│     │  │  │  └─ reportsLineChartData.js
│     │  │  └─ index.js
│     │  ├─ security
│     │  │  └─ index.js
│     │  ├─ tables
│     │  │  ├─ data
│     │  │  │  ├─ authorsTableData.js
│     │  │  │  └─ projectsTableData.js
│     │  │  └─ index.js
│     │  ├─ threatlibrary
│     │  │  ├─ components
│     │  │  │  ├─ DescriptionParser
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ TacticColumn
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ TechniqueCard
│     │  │  │  │  └─ index.js
│     │  │  │  └─ ThreatIntelSettings
│     │  │  │     └─ index.js
│     │  │  └─ index.js
│     │  └─ usermanagement
│     │     ├─ data
│     │     │  └─ usersTableData.js
│     │     └─ index.js
│     └─ routes.js
├─ mediamtx
│  ├─ 1server.crt
│  ├─ 1server.key
│  ├─ mediamtx.exe
│  ├─ mediamtx.yml
│  ├─ server.crt
│  └─ server.key
├─ package-lock.json
├─ README.md
└─ yarn.lock

```
```
Cyber-Challenge-CCTV-Cyber-Warriors
├─ backend
│  ├─ .env
│  ├─ .env_template
│  ├─ abuseipdb-service.js
│  ├─ alerts-service.js
│  ├─ alerts.json
│  ├─ authMiddleware.js
│  ├─ blocklist-service.js
│  ├─ camera-health-service.js
│  ├─ camera-service.js
│  ├─ cameras.json
│  ├─ enterprise-attack.json
│  ├─ ffmpeg.exe
│  ├─ ffplay.exe
│  ├─ ffprobe.exe
│  ├─ geofence-service.js
│  ├─ geofence-settings.json
│  ├─ hash.js
│  ├─ ip-blocklist.json
│  ├─ ip-info-service.js
│  ├─ log-service.js
│  ├─ logs.json
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ server.js
│  ├─ threat-intel-service.js
│  ├─ threat-intel-settings-service.js
│  ├─ threat-intel-settings.json
│  ├─ user-service.js
│  └─ users.json
├─ frontend
│  ├─ .env
│  ├─ .envtemplate
│  ├─ .eslintrc.json
│  ├─ .npmrc
│  ├─ .prettierrc.json
│  ├─ CHANGELOG.md
│  ├─ genezio.yaml
│  ├─ ISSUE_TEMPLATE.md
│  ├─ jsconfig.json
│  ├─ LICENSE.md
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ public
│  │  ├─ apple-icon.png
│  │  ├─ favicon.png
│  │  ├─ index.html
│  │  ├─ manifest.json
│  │  └─ robots.txt
│  ├─ README.md
│  └─ src
│     ├─ apiClient.js
│     ├─ App.js
│     ├─ assets
│     │  ├─ images
│     │  │  ├─ 3409297.jpg
│     │  │  ├─ apple-icon.png
│     │  │  ├─ bg-profile.jpeg
│     │  │  ├─ bg-reset-cover.jpeg
│     │  │  ├─ bg-sign-in-basic.jpeg
│     │  │  ├─ bg-sign-up-cover.jpeg
│     │  │  ├─ bruce-mars.jpg
│     │  │  ├─ favicon.png
│     │  │  ├─ home-decor-1.jpg
│     │  │  ├─ home-decor-2.jpg
│     │  │  ├─ home-decor-3.jpg
│     │  │  ├─ home-decor-4.jpeg
│     │  │  ├─ icons
│     │  │  │  └─ flags
│     │  │  │     ├─ AU.png
│     │  │  │     ├─ BR.png
│     │  │  │     ├─ DE.png
│     │  │  │     ├─ GB.png
│     │  │  │     └─ US.png
│     │  │  ├─ illustrations
│     │  │  │  └─ pattern-tree.svg
│     │  │  ├─ ivana-square.jpg
│     │  │  ├─ kal-visuals-square.jpg
│     │  │  ├─ logo-ct-dark.png
│     │  │  ├─ logo-ct.png
│     │  │  ├─ logos
│     │  │  │  ├─ gray-logos
│     │  │  │  │  ├─ logo-coinbase.svg
│     │  │  │  │  ├─ logo-nasa.svg
│     │  │  │  │  ├─ logo-netflix.svg
│     │  │  │  │  ├─ logo-pinterest.svg
│     │  │  │  │  ├─ logo-spotify.svg
│     │  │  │  │  └─ logo-vodafone.svg
│     │  │  │  ├─ mastercard.png
│     │  │  │  └─ visa.png
│     │  │  ├─ marie.jpg
│     │  │  ├─ small-logos
│     │  │  │  ├─ bootstrap.svg
│     │  │  │  ├─ creative-tim.svg
│     │  │  │  ├─ devto.svg
│     │  │  │  ├─ github.svg
│     │  │  │  ├─ google-webdev.svg
│     │  │  │  ├─ icon-bulb.svg
│     │  │  │  ├─ logo-asana.svg
│     │  │  │  ├─ logo-atlassian.svg
│     │  │  │  ├─ logo-invision.svg
│     │  │  │  ├─ logo-jira.svg
│     │  │  │  ├─ logo-slack.svg
│     │  │  │  ├─ logo-spotify.svg
│     │  │  │  └─ logo-xd.svg
│     │  │  ├─ team-1.jpg
│     │  │  ├─ team-2.jpg
│     │  │  ├─ team-3.jpg
│     │  │  ├─ team-4.jpg
│     │  │  └─ team-5.jpg
│     │  ├─ theme
│     │  │  ├─ base
│     │  │  │  ├─ borders.js
│     │  │  │  ├─ boxShadows.js
│     │  │  │  ├─ breakpoints.js
│     │  │  │  ├─ colors.js
│     │  │  │  ├─ globals.js
│     │  │  │  └─ typography.js
│     │  │  ├─ components
│     │  │  │  ├─ appBar.js
│     │  │  │  ├─ avatar.js
│     │  │  │  ├─ breadcrumbs.js
│     │  │  │  ├─ button
│     │  │  │  │  ├─ contained.js
│     │  │  │  │  ├─ index.js
│     │  │  │  │  ├─ outlined.js
│     │  │  │  │  ├─ root.js
│     │  │  │  │  └─ text.js
│     │  │  │  ├─ buttonBase.js
│     │  │  │  ├─ card
│     │  │  │  │  ├─ cardContent.js
│     │  │  │  │  ├─ cardMedia.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ container.js
│     │  │  │  ├─ dialog
│     │  │  │  │  ├─ dialogActions.js
│     │  │  │  │  ├─ dialogContent.js
│     │  │  │  │  ├─ dialogContentText.js
│     │  │  │  │  ├─ dialogTitle.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ divider.js
│     │  │  │  ├─ flatpickr.js
│     │  │  │  ├─ form
│     │  │  │  │  ├─ autocomplete.js
│     │  │  │  │  ├─ checkbox.js
│     │  │  │  │  ├─ formControlLabel.js
│     │  │  │  │  ├─ formLabel.js
│     │  │  │  │  ├─ input.js
│     │  │  │  │  ├─ inputLabel.js
│     │  │  │  │  ├─ inputOutlined.js
│     │  │  │  │  ├─ radio.js
│     │  │  │  │  ├─ select.js
│     │  │  │  │  ├─ switchButton.js
│     │  │  │  │  └─ textField.js
│     │  │  │  ├─ icon.js
│     │  │  │  ├─ iconButton.js
│     │  │  │  ├─ linearProgress.js
│     │  │  │  ├─ link.js
│     │  │  │  ├─ list
│     │  │  │  │  ├─ index.js
│     │  │  │  │  ├─ listItem.js
│     │  │  │  │  └─ listItemText.js
│     │  │  │  ├─ menu
│     │  │  │  │  ├─ index.js
│     │  │  │  │  └─ menuItem.js
│     │  │  │  ├─ popover.js
│     │  │  │  ├─ sidenav.js
│     │  │  │  ├─ slider.js
│     │  │  │  ├─ stepper
│     │  │  │  │  ├─ index.js
│     │  │  │  │  ├─ step.js
│     │  │  │  │  ├─ stepConnector.js
│     │  │  │  │  ├─ stepIcon.js
│     │  │  │  │  └─ stepLabel.js
│     │  │  │  ├─ svgIcon.js
│     │  │  │  ├─ table
│     │  │  │  │  ├─ tableCell.js
│     │  │  │  │  ├─ tableContainer.js
│     │  │  │  │  └─ tableHead.js
│     │  │  │  ├─ tabs
│     │  │  │  │  ├─ index.js
│     │  │  │  │  └─ tab.js
│     │  │  │  └─ tooltip.js
│     │  │  ├─ functions
│     │  │  │  ├─ boxShadow.js
│     │  │  │  ├─ gradientChartLine.js
│     │  │  │  ├─ hexToRgb.js
│     │  │  │  ├─ linearGradient.js
│     │  │  │  ├─ pxToRem.js
│     │  │  │  └─ rgba.js
│     │  │  ├─ index.js
│     │  │  └─ theme-rtl.js
│     │  └─ theme-dark
│     │     ├─ base
│     │     │  ├─ borders.js
│     │     │  ├─ boxShadows.js
│     │     │  ├─ breakpoints.js
│     │     │  ├─ colors.js
│     │     │  ├─ globals.js
│     │     │  └─ typography.js
│     │     ├─ components
│     │     │  ├─ appBar.js
│     │     │  ├─ avatar.js
│     │     │  ├─ breadcrumbs.js
│     │     │  ├─ button
│     │     │  │  ├─ contained.js
│     │     │  │  ├─ index.js
│     │     │  │  ├─ outlined.js
│     │     │  │  ├─ root.js
│     │     │  │  └─ text.js
│     │     │  ├─ buttonBase.js
│     │     │  ├─ card
│     │     │  │  ├─ cardContent.js
│     │     │  │  ├─ cardMedia.js
│     │     │  │  └─ index.js
│     │     │  ├─ container.js
│     │     │  ├─ dialog
│     │     │  │  ├─ dialogActions.js
│     │     │  │  ├─ dialogContent.js
│     │     │  │  ├─ dialogContentText.js
│     │     │  │  ├─ dialogTitle.js
│     │     │  │  └─ index.js
│     │     │  ├─ divider.js
│     │     │  ├─ form
│     │     │  │  ├─ autocomplete.js
│     │     │  │  ├─ checkbox.js
│     │     │  │  ├─ formControlLabel.js
│     │     │  │  ├─ formLabel.js
│     │     │  │  ├─ input.js
│     │     │  │  ├─ inputLabel.js
│     │     │  │  ├─ inputOutlined.js
│     │     │  │  ├─ radio.js
│     │     │  │  ├─ select.js
│     │     │  │  ├─ switchButton.js
│     │     │  │  └─ textField.js
│     │     │  ├─ icon.js
│     │     │  ├─ iconButton.js
│     │     │  ├─ linearProgress.js
│     │     │  ├─ link.js
│     │     │  ├─ list
│     │     │  │  ├─ index.js
│     │     │  │  ├─ listItem.js
│     │     │  │  └─ listItemText.js
│     │     │  ├─ menu
│     │     │  │  ├─ index.js
│     │     │  │  └─ menuItem.js
│     │     │  ├─ popover.js
│     │     │  ├─ sidenav.js
│     │     │  ├─ slider.js
│     │     │  ├─ stepper
│     │     │  │  ├─ index.js
│     │     │  │  ├─ step.js
│     │     │  │  ├─ stepConnector.js
│     │     │  │  ├─ stepIcon.js
│     │     │  │  └─ stepLabel.js
│     │     │  ├─ svgIcon.js
│     │     │  ├─ table
│     │     │  │  ├─ tableCell.js
│     │     │  │  ├─ tableContainer.js
│     │     │  │  └─ tableHead.js
│     │     │  ├─ tabs
│     │     │  │  ├─ index.js
│     │     │  │  └─ tab.js
│     │     │  └─ tooltip.js
│     │     ├─ functions
│     │     │  ├─ boxShadow.js
│     │     │  ├─ gradientChartLine.js
│     │     │  ├─ hexToRgb.js
│     │     │  ├─ linearGradient.js
│     │     │  ├─ pxToRem.js
│     │     │  └─ rgba.js
│     │     ├─ index.js
│     │     └─ theme-rtl.js
│     ├─ components
│     │  ├─ MDAlert
│     │  │  ├─ index.js
│     │  │  ├─ MDAlertCloseIcon.js
│     │  │  └─ MDAlertRoot.js
│     │  ├─ MDAvatar
│     │  │  ├─ index.js
│     │  │  └─ MDAvatarRoot.js
│     │  ├─ MDBadge
│     │  │  ├─ index.js
│     │  │  └─ MDBadgeRoot.js
│     │  ├─ MDBox
│     │  │  ├─ index.js
│     │  │  └─ MDBoxRoot.js
│     │  ├─ MDButton
│     │  │  ├─ index.js
│     │  │  └─ MDButtonRoot.js
│     │  ├─ MDInput
│     │  │  ├─ index.js
│     │  │  └─ MDInputRoot.js
│     │  ├─ MDPagination
│     │  │  ├─ index.js
│     │  │  └─ MDPaginationItemRoot.js
│     │  ├─ MDProgress
│     │  │  ├─ index.js
│     │  │  └─ MDProgressRoot.js
│     │  ├─ MDSnackbar
│     │  │  ├─ index.js
│     │  │  └─ MDSnackbarIconRoot.js
│     │  ├─ MDTypography
│     │  │  ├─ index.js
│     │  │  └─ MDTypographyRoot.js
│     │  └─ ProtectedRoute
│     │     └─ index.js
│     ├─ context
│     │  ├─ index.js
│     │  └─ NotificationContext.js
│     ├─ examples
│     │  ├─ Breadcrumbs
│     │  │  └─ index.js
│     │  ├─ Cards
│     │  │  ├─ BlogCards
│     │  │  │  └─ SimpleBlogCard
│     │  │  │     └─ index.js
│     │  │  ├─ InfoCards
│     │  │  │  ├─ DefaultInfoCard
│     │  │  │  │  └─ index.js
│     │  │  │  └─ ProfileInfoCard
│     │  │  │     └─ index.js
│     │  │  ├─ MasterCard
│     │  │  │  └─ index.js
│     │  │  ├─ ProjectCards
│     │  │  │  └─ DefaultProjectCard
│     │  │  │     └─ index.js
│     │  │  └─ StatisticsCards
│     │  │     └─ ComplexStatisticsCard
│     │  │        └─ index.js
│     │  ├─ Charts
│     │  │  ├─ BarCharts
│     │  │  │  ├─ HorizontalBarChart
│     │  │  │  │  ├─ configs
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ ReportsBarChart
│     │  │  │  │  ├─ configs
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  └─ VerticalBarChart
│     │  │  │     ├─ configs
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ BubbleChart
│     │  │  │  ├─ configs
│     │  │  │  │  └─ index.js
│     │  │  │  └─ index.js
│     │  │  ├─ DoughnutCharts
│     │  │  │  └─ DefaultDoughnutChart
│     │  │  │     ├─ configs
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ LineCharts
│     │  │  │  ├─ DefaultLineChart
│     │  │  │  │  ├─ configs
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ GradientLineChart
│     │  │  │  │  ├─ configs
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ ProgressLineChart
│     │  │  │  │  ├─ config
│     │  │  │  │  │  └─ index.js
│     │  │  │  │  └─ index.js
│     │  │  │  └─ ReportsLineChart
│     │  │  │     ├─ configs
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ MixedChart
│     │  │  │  ├─ configs
│     │  │  │  │  └─ index.js
│     │  │  │  └─ index.js
│     │  │  ├─ PieChart
│     │  │  │  ├─ configs
│     │  │  │  │  └─ index.js
│     │  │  │  └─ index.js
│     │  │  ├─ PolarChart
│     │  │  │  ├─ configs
│     │  │  │  │  └─ index.js
│     │  │  │  └─ index.js
│     │  │  └─ RadarChart
│     │  │     ├─ configs
│     │  │     │  └─ index.js
│     │  │     └─ index.js
│     │  ├─ Configurator
│     │  │  ├─ ConfiguratorRoot.js
│     │  │  └─ index.js
│     │  ├─ Footer
│     │  │  └─ index.js
│     │  ├─ Items
│     │  │  └─ NotificationItem
│     │  │     ├─ index.js
│     │  │     └─ styles.js
│     │  ├─ LayoutContainers
│     │  │  ├─ DashboardLayout
│     │  │  │  └─ index.js
│     │  │  └─ PageLayout
│     │  │     └─ index.js
│     │  ├─ Lists
│     │  │  └─ ProfilesList
│     │  │     └─ index.js
│     │  ├─ Navbars
│     │  │  ├─ DashboardNavbar
│     │  │  │  ├─ index.js
│     │  │  │  └─ styles.js
│     │  │  └─ DefaultNavbar
│     │  │     ├─ DefaultNavbarLink.js
│     │  │     ├─ DefaultNavbarMobile.js
│     │  │     └─ index.js
│     │  ├─ Sidenav
│     │  │  ├─ index.js
│     │  │  ├─ SidenavCollapse.js
│     │  │  ├─ SidenavRoot.js
│     │  │  └─ styles
│     │  │     ├─ sidenav.js
│     │  │     └─ sidenavCollapse.js
│     │  ├─ Tables
│     │  │  └─ DataTable
│     │  │     ├─ DataTableBodyCell.js
│     │  │     ├─ DataTableHeadCell.js
│     │  │     └─ index.js
│     │  └─ Timeline
│     │     ├─ context
│     │     │  └─ index.js
│     │     ├─ TimelineItem
│     │     │  ├─ index.js
│     │     │  └─ styles.js
│     │     └─ TimelineList
│     │        └─ index.js
│     ├─ index.js
│     ├─ layouts
│     │  ├─ attack-simulation
│     │  │  ├─ components
│     │  │  │  ├─ AttackControls.js
│     │  │  │  ├─ LiveSecurityLog.js
│     │  │  │  ├─ RealtimeBlocklist.js
│     │  │  │  └─ TechniqueDetailModal.js
│     │  │  └─ index.js
│     │  ├─ authentication
│     │  │  ├─ components
│     │  │  │  ├─ BasicLayout
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ CoverLayout
│     │  │  │  │  └─ index.js
│     │  │  │  └─ Footer
│     │  │  │     └─ index.js
│     │  │  ├─ reset-password
│     │  │  │  └─ cover
│     │  │  │     └─ index.js
│     │  │  ├─ sign-in
│     │  │  │  └─ index.js
│     │  │  └─ sign-up
│     │  │     └─ index.js
│     │  ├─ billing
│     │  │  ├─ components
│     │  │  │  ├─ Bill
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ BillingInformation
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ Invoice
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ Invoices
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ PaymentMethod
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ Transaction
│     │  │  │  │  └─ index.js
│     │  │  │  └─ Transactions
│     │  │  │     └─ index.js
│     │  │  └─ index.js
│     │  ├─ blocklist
│     │  │  ├─ countries.js
│     │  │  ├─ data
│     │  │  │  └─ blocklistTableData.js
│     │  │  └─ index.js
│     │  ├─ dashboard
│     │  │  ├─ components
│     │  │  │  ├─ CameraHealth
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ CameraView
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ OrdersOverview
│     │  │  │  │  └─ index.js
│     │  │  │  └─ Projects
│     │  │  │     ├─ data
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ data
│     │  │  │  ├─ reportsBarChartData.js
│     │  │  │  └─ reportsLineChartData.js
│     │  │  └─ index.js
│     │  ├─ notifications
│     │  │  └─ index.js
│     │  ├─ profile
│     │  │  ├─ components
│     │  │  │  ├─ Header
│     │  │  │  │  └─ index.js
│     │  │  │  └─ PlatformSettings
│     │  │  │     └─ index.js
│     │  │  ├─ data
│     │  │  │  └─ profilesListData.js
│     │  │  └─ index.js
│     │  ├─ rtl
│     │  │  ├─ components
│     │  │  │  ├─ OrdersOverview
│     │  │  │  │  └─ index.js
│     │  │  │  └─ Projects
│     │  │  │     ├─ data
│     │  │  │     │  └─ index.js
│     │  │  │     └─ index.js
│     │  │  ├─ data
│     │  │  │  ├─ reportsBarChartData.js
│     │  │  │  └─ reportsLineChartData.js
│     │  │  └─ index.js
│     │  ├─ security
│     │  │  └─ index.js
│     │  ├─ tables
│     │  │  ├─ data
│     │  │  │  ├─ authorsTableData.js
│     │  │  │  └─ projectsTableData.js
│     │  │  └─ index.js
│     │  ├─ threatlibrary
│     │  │  ├─ components
│     │  │  │  ├─ DescriptionParser
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ TacticColumn
│     │  │  │  │  └─ index.js
│     │  │  │  ├─ TechniqueCard
│     │  │  │  │  └─ index.js
│     │  │  │  └─ ThreatIntelSettings
│     │  │  │     └─ index.js
│     │  │  └─ index.js
│     │  └─ usermanagement
│     │     ├─ data
│     │     │  └─ usersTableData.js
│     │     └─ index.js
│     └─ routes.js
├─ mediamtx
│  ├─ 1server.crt
│  ├─ 1server.key
│  ├─ mediamtx.exe
│  ├─ mediamtx.yml
│  ├─ server.crt
│  └─ server.key
├─ package-lock.json
├─ README.md
└─ yarn.lock

```