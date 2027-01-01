/**
 * Homepage showcase â€” edit this file only.
 *
 * 1. Import your component at the top
 * 2. Add c("slug", <Component />, "components/.../file.tsx", "ExportName") to a row
 * 3. Each inner array = one row â€” use 1, 2, or 3 items
 *
 * Moving a file? Update the import AND the c(..., "components/...", ...) path.
 * Category comes from that path. Verify with: npm run check:showcase
 */
import { cloneElement, type ReactElement, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";

const AsciiFieldBackground = dynamic(() =>
  import("@/components/background/AsciiFieldBackground").then(
    (m) => m.AsciiFieldBackground,
  ),
);
const ExpandingImageAccordion = dynamic(() =>
  import("@/components/accordions/expanding-image-accordion").then(
    (m) => m.ExpandingImageAccordion,
  ),
);
const BlossomBreezeBackground = dynamic(() =>
  import("@/components/background/blossom-breeze-background").then(
    (m) => m.BlossomBreezeBackground,
  ),
);
const DarkCarbonSpotlightBackground = dynamic(() =>
  import("@/components/background/dark-carbon-spotlight-background").then(
    (m) => m.DarkCarbonSpotlightBackground,
  ),
);
const DitherImageBackground = dynamic(() =>
  import("@/components/background/dither-image-background").then(
    (m) => m.DitherImageBackground,
  ),
);
const GardenButterfliesBackground = dynamic(() =>
  import("@/components/background/garden-butterflies-background").then(
    (m) => m.GardenButterfliesBackground,
  ),
);
const KoiPondBackground = dynamic(() =>
  import("@/components/background/KoiPondBackground").then(
    (m) => m.KoiPondBackground,
  ),
);
const PaperPlanesBackground = dynamic(() =>
  import("@/components/background/paper-planes-background").then(
    (m) => m.PaperPlanesBackground,
  ),
);
const PixelFadeBackground = dynamic(() =>
  import("@/components/background/pixel-fade-background").then(
    (m) => m.PixelFadeBackground,
  ),
);
const SnowfallBackground = dynamic(() =>
  import("@/components/background/snowfall-background").then(
    (m) => m.SnowfallBackground,
  ),
);
const DndFaceWidget = dynamic(() =>
  import("@/components/widgets/dnd-face-widget").then((m) => m.DndFaceWidget),
);
const AudioRecorderWidget = dynamic(() =>
  import("@/components/widgets/audio-recorder-widget").then(
    (m) => m.AudioRecorderWidget,
  ),
);
const IosEarbudsWidget = dynamic(() =>
  import("@/components/widgets/ios-earbuds-widget").then(
    (m) => m.IosEarbudsWidget,
  ),
);
const RecorderFaceWidget = dynamic(() =>
  import("@/components/widgets/recorder-face-widget").then(
    (m) => m.RecorderFaceWidget,
  ),
);
const VoiceAssistantWidget = dynamic(() =>
  import("@/components/widgets/voice-assistant-widget").then(
    (m) => m.VoiceAssistantWidget,
  ),
);
const BatteryFaceWidget = dynamic(() =>
  import("@/components/widgets/battery-face-widget").then(
    (m) => m.BatteryFaceWidget,
  ),
);
const SunriseHorizonBackground = dynamic(() =>
  import("@/components/background/sunrise-horizon-background").then(
    (m) => m.SunriseHorizonBackground,
  ),
);
const CopyButton = dynamic(() =>
  import("@/components/buttons/copy-button").then((m) => m.CopyButton),
);
const DimpleSwitch = dynamic(() =>
  import("@/components/buttons/dimple-switch").then((m) => m.DimpleSwitch),
);
const TextLoader = dynamic(() =>
  import("@/components/loaders/text-loader").then((m) => m.TextLoader),
);
const QuantityStepperButton = dynamic(() =>
  import("@/components/buttons/quantity-stepper-button").then(
    (m) => m.QuantityStepperButton,
  ),
);
const GlossyActionButton = dynamic(() =>
  import("@/components/buttons/glossy-action-button").then(
    (m) => m.GlossyActionButton,
  ),
);
const SlideToConfirmButton = dynamic(() =>
  import("@/components/buttons/slide-to-confirm-button").then(
    (m) => m.SlideToConfirmButton,
  ),
);
const ThreeDIconButton = dynamic(() =>
  import("@/components/buttons/three-d-icon-button").then(
    (m) => m.ThreeDIconButton,
  ),
);
const BluetoothFaceWidget = dynamic(() =>
  import("@/components/widgets/bluetooth-face-widget").then(
    (m) => m.BluetoothFaceWidget,
  ),
);
const DailyActivityCalendarWidget = dynamic(() =>
  import("@/components/widgets/daily-activity-calendar-widget").then(
    (m) => m.DailyActivityCalendarWidget,
  ),
);
const DateRangePickerCard = dynamic(() =>
  import("@/components/calender/date-range-picker-card").then(
    (m) => m.DateRangePickerCard,
  ),
);
const EventCountdownCard = dynamic(() =>
  import("@/components/calender/event-countdown-card").then(
    (m) => m.EventCountdownCard,
  ),
);
const IosCalenderWidget = dynamic(() =>
  import("@/components/widgets/ios-calender-widget").then(
    (m) => m.IosCalenderWidget,
  ),
);
const AppDock = dynamic(() =>
  import("@/components/docks/app-dock").then((m) => m.AppDock),
);
const AvatarStack = dynamic(() =>
  import("@/components/avatar/avatar-stack").then((m) => m.AvatarStack),
);
const MacDock = dynamic(() =>
  import("@/components/docks/mac-dock").then((m) => m.MacDock),
);
const SpotlightBar = dynamic(() =>
  import("@/components/docks/spotlight-bar").then((m) => m.SpotlightBar),
);
const ResourceLinksPanel = dynamic(() =>
  import("@/components/resources/resource-links-panel").then(
    (m) => m.ResourceLinksPanel,
  ),
);
const FacebookPostCard = dynamic(() =>
  import("@/components/socials/facebook-post-card").then(
    (m) => m.FacebookPostCard,
  ),
);
const CircleCutFrame = dynamic(() =>
  import("@/components/frames/circle-cut-frame").then((m) => m.CircleCutFrame),
);
const HardShadowPolaroidFrame = dynamic(() =>
  import("@/components/frames/hard-shadow-polaroid-frame").then(
    (m) => m.HardShadowPolaroidFrame,
  ),
);
const StickyNotePolaroidFrame = dynamic(() =>
  import("@/components/frames/sticky-note-polaroid-frame").then(
    (m) => m.StickyNotePolaroidFrame,
  ),
);
const TransformBoxFrame = dynamic(() =>
  import("@/components/frames/transform-box-frame").then(
    (m) => m.TransformBoxFrame,
  ),
);
const TransformPlusFrame = dynamic(() =>
  import("@/components/frames/transform-plus-frame").then(
    (m) => m.TransformPlusFrame,
  ),
);
const PixelWorldGlobe = dynamic(() =>
  import("@/components/map/pixel-world-globe").then((m) => m.PixelWorldGlobe),
);
const PixelWorldMap = dynamic(() =>
  import("@/components/map/pixel-world-map").then((m) => m.PixelWorldMap),
);
const LiquidBottomNavbarPreview = dynamic(() =>
  import("@/app/(docs)/components/_components/shared/liquid-bottom-navbar-preview").then(
    (m) => m.LiquidBottomNavbarPreview,
  ),
);
const GitHubRepoCard = dynamic(() =>
  import("@/components/socials/github-repo-card").then((m) => m.GitHubRepoCard),
);
const ComboboxFieldInput = dynamic(() =>
  import("@/components/inputs/combobox-field-input").then(
    (m) => m.ComboboxFieldInput,
  ),
);
const DateFieldInput = dynamic(() =>
  import("@/components/inputs/date-field-input").then((m) => m.DateFieldInput),
);
const FileUploadFieldInput = dynamic(() =>
  import("@/components/inputs/file-upload-field-input").then(
    (m) => m.FileUploadFieldInput,
  ),
);
const FloatingLabelFieldInput = dynamic(() =>
  import("@/components/inputs/floating-label-field-input").then(
    (m) => m.FloatingLabelFieldInput,
  ),
);
const ContactForm = dynamic(() =>
  import("@/components/forms/contact-form").then((m) => m.ContactForm),
);
const ForgotPasswordForm = dynamic(() =>
  import("@/components/forms/forgot-password-form").then(
    (m) => m.ForgotPasswordForm,
  ),
);
const LoginForm = dynamic(() =>
  import("@/components/forms/login-form").then((m) => m.LoginForm),
);
const NewsletterForm = dynamic(() =>
  import("@/components/forms/newsletter-form").then((m) => m.NewsletterForm),
);
const SignupForm = dynamic(() =>
  import("@/components/forms/signup-form").then((m) => m.SignupForm),
);
const CheckboxFieldInput = dynamic(() =>
  import("@/components/inputs/checkbox-field-input").then(
    (m) => m.CheckboxFieldInput,
  ),
);
const InputGroupField = dynamic(() =>
  import("@/components/inputs/input-group-field").then(
    (m) => m.InputGroupField,
  ),
);
const PasswordFieldInput = dynamic(() =>
  import("@/components/inputs/password-field-input").then(
    (m) => m.PasswordFieldInput,
  ),
);
const PhoneFieldInput = dynamic(() =>
  import("@/components/inputs/phone-field-input").then(
    (m) => m.PhoneFieldInput,
  ),
);
const RadioGroupFieldInput = dynamic(() =>
  import("@/components/inputs/radio-group-field-input").then(
    (m) => m.RadioGroupFieldInput,
  ),
);
const SearchInput = dynamic(() =>
  import("@/components/inputs/search-input").then((m) => m.SearchInput),
);
const SelectFieldInput = dynamic(() =>
  import("@/components/inputs/select-field-input").then(
    (m) => m.SelectFieldInput,
  ),
);
const SwitchFieldInput = dynamic(() =>
  import("@/components/inputs/switch-field-input").then(
    (m) => m.SwitchFieldInput,
  ),
);
const TextFieldInput = dynamic(() =>
  import("@/components/inputs/text-field-input").then((m) => m.TextFieldInput),
);
const TextareaFieldInput = dynamic(() =>
  import("@/components/inputs/textarea-field-input").then(
    (m) => m.TextareaFieldInput,
  ),
);
const InstagramPostCard = dynamic(() =>
  import("@/components/socials/instagram-post-card").then(
    (m) => m.InstagramPostCard,
  ),
);
const JournalWritingCard = dynamic(() =>
  import("@/components/text/journal-writing-card").then(
    (m) => m.JournalWritingCard,
  ),
);
const LinkedInPostCard = dynamic(() =>
  import("@/components/socials/linked-in-post-card").then(
    (m) => m.LinkedInPostCard,
  ),
);
const LinkedInProfileCard = dynamic(() =>
  import("@/components/socials/linked-in-profile-card").then(
    (m) => m.LinkedInProfileCard,
  ),
);
const NotepadCard = dynamic(() =>
  import("@/components/text/notepad-card").then((m) => m.NotepadCard),
);
const ThermalReceiptCard = dynamic(() =>
  import("@/components/text/thermal-receipt-card").then(
    (m) => m.ThermalReceiptCard,
  ),
);
const ThreadsPostCard = dynamic(() =>
  import("@/components/socials/threads-post-card").then(
    (m) => m.ThreadsPostCard,
  ),
);
const TwitterPostCard = dynamic(() =>
  import("@/components/socials/twitter-post-card").then(
    (m) => m.TwitterPostCard,
  ),
);
const TwitterProfileCard = dynamic(() =>
  import("@/components/socials/twitter-profile-card").then(
    (m) => m.TwitterProfileCard,
  ),
);
const AnalogClockWidget = dynamic(() =>
  import("@/components/widgets/analog-clock-widget").then(
    (m) => m.AnalogClockWidget,
  ),
);
const IosDigitalClockWidget = dynamic(() =>
  import("@/components/widgets/ios-digital-clock-widget").then(
    (m) => m.IosDigitalClockWidget,
  ),
);
const CompassWidget = dynamic(() =>
  import("@/components/widgets/compass-widget").then((m) => m.CompassWidget),
);
const FilterSortDropdown = dynamic(() =>
  import("@/components/dropdowns/filter-sort-dropdown").then(
    (m) => m.FilterSortDropdown,
  ),
);
const NotificationDropdown = dynamic(() =>
  import("@/components/dropdowns/notification-dropdown").then(
    (m) => m.NotificationDropdown,
  ),
);
const UserMenuDropdown = dynamic(() =>
  import("@/components/dropdowns/user-menu-dropdown").then(
    (m) => m.UserMenuDropdown,
  ),
);
const GithubContributionCard = dynamic(() =>
  import("@/components/socials/github-contribution").then(
    (m) => m.GithubContributionCard,
  ),
);
const IosMapLocationWidget = dynamic(() =>
  import("@/components/widgets/ios-map-location-widget").then(
    (m) => m.IosMapLocationWidget,
  ),
);
const AppleWatchMockupCard = dynamic(() =>
  import("@/components/mockups/apple-watch-mockup-card").then(
    (m) => m.AppleWatchMockupCard,
  ),
);
const BrowserMockupCard = dynamic(() =>
  import("@/components/mockups/browser-mockup-card").then(
    (m) => m.BrowserMockupCard,
  ),
);
const IpodMockupCard = dynamic(() =>
  import("@/components/mockups/apple-ipod-mockup-card").then(
    (m) => m.IpodMockupCard,
  ),
);
const IpadMockupCard = dynamic(() =>
  import("@/components/mockups/tablet-mockup-card").then(
    (m) => m.IpadMockupCard,
  ),
);
const LaptopMockupCard = dynamic(() =>
  import("@/components/mockups/laptop-mockup-card").then(
    (m) => m.LaptopMockupCard,
  ),
);
const PhoneMockupCard = dynamic(() =>
  import("@/components/mockups/phone-mockup-card").then(
    (m) => m.PhoneMockupCard,
  ),
);
const AnalyticsDataTable = dynamic(() =>
  import("@/components/tables/analytics-data-table").then(
    (m) => m.AnalyticsDataTable,
  ),
);
const ExpandableOrdersTable = dynamic(() =>
  import("@/components/tables/expandable-orders-table").then(
    (m) => m.ExpandableOrdersTable,
  ),
);
const TeamPermissionsTable = dynamic(() =>
  import("@/components/tables/team-permissions-table").then(
    (m) => m.TeamPermissionsTable,
  ),
);
const DeploymentLogsTable = dynamic(() =>
  import("@/components/tables/deployment-logs-table").then(
    (m) => m.DeploymentLogsTable,
  ),
);
const BillingInvoicesTable = dynamic(() =>
  import("@/components/tables/billing-invoices-table").then(
    (m) => m.BillingInvoicesTable,
  ),
);
const AppleNotificationBanner = dynamic(() =>
  import("@/components/notifications/apple-notification-banner").then(
    (m) => m.AppleNotificationBanner,
  ),
);
const CalendarReminderNotificationBanner = dynamic(() =>
  import("@/components/notifications/calendar-reminder-notification-banner").then(
    (m) => m.CalendarReminderNotificationBanner,
  ),
);
const ChatBubbleNotificationBanner = dynamic(() =>
  import("@/components/notifications/chat-bubble-notification-banner").then(
    (m) => m.ChatBubbleNotificationBanner,
  ),
);
const DeliveryNotificationBanner = dynamic(() =>
  import("@/components/notifications/delivery-notification-banner").then(
    (m) => m.DeliveryNotificationBanner,
  ),
);
const DeployNotificationBanner = dynamic(() =>
  import("@/components/notifications/deploy-notification-banner").then(
    (m) => m.DeployNotificationBanner,
  ),
);
const EmailNotificationBanner = dynamic(() =>
  import("@/components/notifications/email-notification-banner").then(
    (m) => m.EmailNotificationBanner,
  ),
);
const IncomingCallNotificationBanner = dynamic(() =>
  import("@/components/notifications/incoming-call-notification-banner").then(
    (m) => m.IncomingCallNotificationBanner,
  ),
);
const PaymentNotificationBanner = dynamic(() =>
  import("@/components/notifications/payment-notification-banner").then(
    (m) => m.PaymentNotificationBanner,
  ),
);
const SystemAlertBanner = dynamic(() =>
  import("@/components/notifications/system-alert-banner").then(
    (m) => m.SystemAlertBanner,
  ),
);
const TorchFaceWidget = dynamic(() =>
  import("@/components/widgets/torch-face-widget").then(
    (m) => m.TorchFaceWidget,
  ),
);
const ElectricScooterWidget = dynamic(() =>
  import("@/components/widgets/electric-scooter-widget").then(
    (m) => m.ElectricScooterWidget,
  ),
);
const FlightArrivalWidget = dynamic(() =>
  import("@/components/widgets/flight-arrival-widget").then(
    (m) => m.FlightArrivalWidget,
  ),
);
const MinimalAgendaWidget = dynamic(() =>
  import("@/components/widgets/minimal-agenda-widget").then(
    (m) => m.MinimalAgendaWidget,
  ),
);
const WiFiToggleWidget = dynamic(() =>
  import("@/components/widgets/wifi-toggle-widget").then(
    (m) => m.WiFiToggleWidget,
  ),
);
import { ANNOTATED_TEXT_USAGE } from "@/components/text/annotated-text-showcase";
const AnnotatedTextShowcase = dynamic(() =>
  import("@/components/text/annotated-text-showcase").then(
    (m) => m.AnnotatedTextShowcase,
  ),
);
const OtpBoxedInput = dynamic(() =>
  import("@/components/otp/otp-boxed-input").then((m) => m.OtpBoxedInput),
);
const OtpUnderlineInput = dynamic(() =>
  import("@/components/otp/otp-underline-input").then(
    (m) => m.OtpUnderlineInput,
  ),
);

type ShowcaseOpts = {
  title?: string;
  description?: string;
  usage?: string;
  isNew?: boolean;
};

// Add a showcased component to a row.
export function c(
  slug: string,
  preview: ReactNode,
  file: string,
  exportName: string,
  opts?: ShowcaseOpts,
) {
  return {
    slug,
    file,
    exportName,
    preview: cloneElement(preview as ReactElement, { key: slug }),
    ...opts,
  };
}

const GALLERY_ITEMS = [
  {
    src: "/images/background/background7.webp",
    alt: "Soft sunlit floral meadow backdrop",
    title: "Sunlit Meadow",
    meta: "01",
  },
  {
    src: "/images/background/background5.webp",
    alt: "Botanical leaves light study backdrop",
    title: "Botanical Study",
    meta: "02",
  },
  {
    src: "/images/background/background6.webp",
    alt: "Calm coastal horizon backdrop",
    title: "Coastal Horizon",
    meta: "03",
  },
] as const;

// Each inner array is one homepage row.
export const showcaseRows = [
  [
    c(
      "glossy-action-button",
      <div className="flex flex-wrap items-center justify-center gap-3">
        <GlossyActionButton variant="primary" withArrow>
          Browse Components
        </GlossyActionButton>
        <GlossyActionButton variant="secondary" withArrow>
          Get Started
        </GlossyActionButton>
      </div>,
      "components/buttons/glossy-action-button.tsx",
      "GlossyActionButton",
      {
        title: "Glossy Action",
        description:
          "Tactile top-sheen button with morphing chevron arrow and primary, brand, secondary, outline, and ghost variants.",
        usage:
          '<GlossyActionButton variant="primary" withArrow>Browse Components</GlossyActionButton>',
      },
    ),
    c(
      "slide-to-confirm-button",
      <SlideToConfirmButton />,
      "components/buttons/slide-to-confirm-button.tsx",
      "SlideToConfirmButton",
      {
        title: "Slide to Confirm",
        description:
          "Spring-animated slide-to-confirm pill â€” drag the handle across the track to trigger an action.",
        usage:
          '<SlideToConfirmButton onConfirm={() => console.log("Confirmed")} />',
      },
    ),
    c(
      "3d-icon-button",
      <div className="flex items-center justify-center gap-3">
        <ThreeDIconButton label="Add" variant="solid">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              fill="currentColor"
              fillOpacity={0.16}
            />
            <path
              d="M12 8v8M8 12h8"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
            />
          </svg>
        </ThreeDIconButton>
        <ThreeDIconButton label="Settings" variant="soft">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden
          >
            <circle
              cx="12"
              cy="12"
              r="3.2"
              fill="currentColor"
              fillOpacity={0.2}
              stroke="currentColor"
              strokeWidth={1.9}
            />
            <path
              d="M12 3.5v2.2M12 18.3v2.2M4.9 7.1l1.9 1.1M17.2 15.8l1.9 1.1M4.9 16.9l1.9-1.1M17.2 8.2l1.9-1.1"
              stroke="currentColor"
              strokeWidth={1.9}
              strokeLinecap="round"
            />
          </svg>
        </ThreeDIconButton>
        <ThreeDIconButton label="Add muted" variant="muted">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden
          >
            <path
              d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7A2.5 2.5 0 0 1 16.5 16H10l-4 3.5V16A2.5 2.5 0 0 1 5 13.5v-7Z"
              fill="currentColor"
              fillOpacity={0.16}
              stroke="currentColor"
              strokeWidth={1.9}
              strokeLinejoin="round"
            />
          </svg>
        </ThreeDIconButton>
      </div>,
      "components/buttons/three-d-icon-button.tsx",
      "ThreeDIconButton",
      {
        title: "Tactile 3D Icon",
        description:
          "Square 3D icon button â€” pass any icon as children and a required label for accessibility. Same solid / soft / muted materials as ThreeDButton.",
        usage:
          '<ThreeDIconButton label="Settings" variant="soft"><span>★</span></ThreeDIconButton>',
      },
    ),
  ],
  [
    c(
      "dimple-switch",
      <DimpleSwitch defaultChecked />,
      "components/buttons/dimple-switch.tsx",
      "DimpleSwitch",
      {
        title: "Dimple Switch",
        description:
          "Tactile switch with a dimpled knob, metallic track, and amber on-state fill. Hidden checkbox drives the slide â€” controlled or uncontrolled.",
        usage:
          '<DimpleSwitch defaultChecked onCheckedChange={setEnabled} label="Enable setting" />',
      },
    ),
  ],
  [
    c(
      "copy-button",
      <CopyButton
        command="npx authscale my-backend"
        pointerNote="one command, zero setup"
      />,
      "components/buttons/copy-button.tsx",
      "CopyButton",
      {
        title: "Copy to Clipboard",
        description:
          "Copies text to the clipboard and cross-fades the copy icon into a check with a Copied label. Monospace value, resets on its own.",
        usage:
          '<CopyButton command="npx authscale my-backend"  pointerNote="Try it in one line" />',
      },
    ),
  ],
  [
    c(
      "quantity-stepper-button",
      <QuantityStepperButton />,
      "components/buttons/quantity-stepper-button.tsx",
      "QuantityStepperButton",
      {
        title: "Quantity Stepper",
        description:
          "Inline minus / count / plus control for carts and forms. Clamps between min and max, disables at the edges.",
        usage:
          "<QuantityStepperButton value={1} min={0} max={99} onChange={setQty} />",
      },
    ),
  ],
  [
    c(
      "analog-clock",
      <AnalogClockWidget />,
      "components/widgets/analog-clock-widget.tsx",
      "AnalogClockWidget",
      {
        title: "Analog Clock",
        description:
          "Live analog clock with real moving hands in three dial variants: roman, minimal, and numeric.",
        usage: '<AnalogClockWidget variant="roman" />',
      },
    ),
  ],
  [
    c(
      "wifi-toggle",
      <WiFiToggleWidget />,
      "components/widgets/wifi-toggle-widget.tsx",
      "WiFiToggleWidget",
      {
        description:
          "The toggle you'd expect on an iPhone â€” network name, on/off switch, that familiar iOS weight. Drop it into any control panel or settings screen.",
        usage: '<WiFiToggleWidget networkName="Studio-5G" defaultOn={false} />',
      },
    ),
    c(
      "voice-assistant",
      <VoiceAssistantWidget />,
      "components/widgets/voice-assistant-widget.tsx",
      "VoiceAssistantWidget",
      {
        description:
          "Animated equalizer bars and a mic button that flip between idle and listening. Builds the voice-AI moment without building the whole assistant.",
        usage: '<VoiceAssistantWidget label="Listeningâ€¦" />',
      },
    ),
    c(
      "ios-earbuds",
      <IosEarbudsWidget />,
      "components/widgets/ios-earbuds-widget.tsx",
      "IosEarbudsWidget",
      {
        description:
          "AirPods-style widget showing device name and connection status. Small, familiar, and perfect beside other iOS-style controls.",
        usage: '<IosEarbudsWidget name="AirPods Pro" connected />',
      },
    ),
  ],
  [
    c(
      "recorder-face",
      <RecorderFaceWidget />,
      "components/widgets/recorder-face-widget.tsx",
      "RecorderFaceWidget",
      {
        description:
          "A quirky record button with a mascot face, circular dial, and live timer. Tap to start and pause â€” feels like a tiny dedicated recorder app.",
      },
    ),
    c(
      "battery-face",
      <BatteryFaceWidget />,
      "components/widgets/battery-face-widget.tsx",
      "BatteryFaceWidget",
      {
        description:
          "Battery level as a character â€” arc ring, percentage, hours left, and a face that actually looks sad when you're running low.",
        usage: '<BatteryFaceWidget percent={57} hoursLeft="~5h left" />',
      },
    ),
    c(
      "compass",
      <CompassWidget />,
      "components/widgets/compass-widget.tsx",
      "CompassWidget",
      {
        description:
          "A compass dial with labeled directions and a needle that follows device tilt. Pass a heading prop or let the browser handle orientation.",
        usage: "<CompassWidget heading={45} />",
      },
    ),
  ],
  [
    c(
      "bluetooth-face",
      <BluetoothFaceWidget />,
      "components/widgets/bluetooth-face-widget.tsx",
      "BluetoothFaceWidget",
      {
        description:
          "A teal mascot face that reacts when Bluetooth connects or drops. Toggle on/off with an expression change â€” playful, but still reads as a real status widget.",
        usage: '<BluetoothFaceWidget deviceName="Bluetooth" defaultOn />',
      },
    ),
    c(
      "torch-face",
      <TorchFaceWidget />,
      "components/widgets/torch-face-widget.tsx",
      "TorchFaceWidget",
      {
        description:
          "Yellow flashlight toggle with a face that lights up when the torch is on. Small detail, but the kind people notice on a control sheet.",
      },
    ),
    c(
      "dnd-face",
      <DndFaceWidget />,
      "components/widgets/dnd-face-widget.tsx",
      "DndFaceWidget",
      {
        description:
          "Focus mode as a purple moon mascot â€” tap to toggle DND and watch the expression shift. Makes a utilitarian setting feel a little human.",
        usage: '<DndFaceWidget label="Focus" defaultOn />',
      },
    ),
  ],
  [
    c(
      "ios-digital-clock",
      <IosDigitalClockWidget />,
      "components/widgets/ios-digital-clock-widget.tsx",
      "IosDigitalClockWidget",
      {
        description:
          "Live HH:MM in an iOS squircle with subtle tick marks around the edge. The kind of clock tile you'd find on a lock screen.",
      },
    ),
    c(
      "ios-calender",
      <IosCalenderWidget />,
      "components/widgets/ios-calender-widget.tsx",
      "IosCalenderWidget",
      {
        description:
          "Today's date in the classic iOS calendar tile â€” red weekday, big day number, month underneath. Updates live, no refresh needed.",
      },
    ),
  ],
  [
    c(
      "ios-map-location",
      <IosMapLocationWidget />,
      "components/widgets/ios-map-location-widget.tsx",
      "IosMapLocationWidget",
      {
        description:
          "Map pin widget with your city name â€” simple location card in the iOS family. Good for travel apps, weather screens, or profile headers.",
        usage: '<IosMapLocationWidget city="Kolkata" />',
      },
    ),
  ],
  [
    c("mac-dock", <MacDock />, "components/docks/mac-dock.tsx", "MacDock", {
      description:
        "Frosted macOS-style app dock with smooth hover lift, tooltips, and brand icons â€” Tailwind-only, no motion library.",
      usage:
        '<MacDock items={[{ title: "Home", href: "/", icon: <Home className="size-full" /> }]} />',
    }),
    c("app-dock", <AppDock />, "components/docks/app-dock.tsx", "AppDock", {
      description:
        "Bottom app launcher dock matching MacDock shell, spacing, and hover lift â€” with active state and optional labels.",
      usage:
        '<AppDock activeId="home" showLabels onSelect={(id) => console.log(id)} />',
    }),
    c(
      "avatar-stack",
      <AvatarStack />,
      "components/avatar/avatar-stack.tsx",
      "AvatarStack",
      {
        title: "Avatar Stack",
        description:
          "Overlapping 4-avatar social proof cluster with spring entrance and two-line label â€” ideal beside hero CTAs.",
        usage:
          '<AvatarStack label="Trusted by 100K+" subLabel="founders, developers and creators" />',
      },
    ),
  ],
  [
    c(
      "spotlight-bar",
      <SpotlightBar />,
      "components/docks/spotlight-bar.tsx",
      "SpotlightBar",
      {
        description:
          "Spotlight-style command search in the frosted dock shell â€” keyboard nav and suggestions.",
        usage: "<SpotlightBar onSelectSuggestion={(id) => console.log(id)} />",
      },
    ),
  ],
  [
    c(
      "daily-activity-calendar",
      <DailyActivityCalendarWidget />,
      "components/widgets/daily-activity-calendar-widget.tsx",
      "DailyActivityCalendarWidget",
      {
        description:
          "Month grid for the current month â€” today is highlighted in orange, with a short emerald streak on prior days. Pass activeDays or highlightDay to override.",
        usage:
          "<DailyActivityCalendarWidget activeDays={[12, 13, 14, 15, 16]} highlightDay={17} />",
      },
    ),
  ],
  [
    c(
      "date-range-picker",
      <DateRangePickerCard />,
      "components/calender/date-range-picker-card.tsx",
      "DateRangePickerCard",
      {
        description:
          "Travel-style date range picker â€” first tap sets check-in, second sets check-out, days between fill in.",
        usage: "<DateRangePickerCard onChange={(start, end) => {}} />",
      },
    ),
  ],
  [
    c(
      "resource-links-panel",
      <ResourceLinksPanel className="mt-0" />,
      "components/resources/resource-links-panel.tsx",
      "ResourceLinksPanel",
      {
        description:
          "Resource link list with logo, name, description, and domain per row â€” same layout as the homepage Resources section. Copy and pass title + items.",
        usage:
          '<ResourceLinksPanel title="Resources" items={[{ name: "Motion", description: "For animations", href: "https://motion.dev" }]} />',
      },
    ),
    c(
      "event-countdown-card",
      <EventCountdownCard />,
      "components/calender/event-countdown-card.tsx",
      "EventCountdownCard",
      {
        description:
          "Live countdown to an event â€” days, hours, and minutes update every minute. Editorial typography, no ticker gimmicks.",
        usage:
          '<EventCountdownCard title="Product launch" targetDate="2026-12-01T09:00:00" />',
      },
    ),
    c(
      "audio-recorder",
      <AudioRecorderWidget />,
      "components/widgets/audio-recorder-widget.tsx",
      "AudioRecorderWidget",
      {
        description:
          "Dark recording card with title, date, animated red waveform, and elapsed time. Play and pause feel like a native voice memo app.",
        usage: '<AudioRecorderWidget title="New Audio" date="12.8.24" />',
      },
    ),
    c(
      "flight-arrival",
      <FlightArrivalWidget />,
      "components/widgets/flight-arrival-widget.tsx",
      "FlightArrivalWidget",
      {
        description:
          "Countdown to landing with departure and arrival airports and a plane moving along a progress bar. Built for travel dashboards and trip widgets.",
        usage: "<FlightArrivalWidget arrivalMinutes={53} />",
      },
    ),
  ],
  [
    c(
      "minimal-agenda",
      <MinimalAgendaWidget />,
      "components/widgets/minimal-agenda-widget.tsx",
      "MinimalAgendaWidget",
      {
        description:
          "Today's tasks with times â€” tap a row to mark it done with a strikethrough and checkmark. Clean enough for a daily planner sidebar.",
      },
    ),
    c(
      "electric-scooter",
      <ElectricScooterWidget />,
      "components/widgets/electric-scooter-widget.tsx",
      "ElectricScooterWidget",
      {
        description:
          "Ride summary with scooter photo, distance, average speed, and duration. Leaf icon included â€” built for micro-mobility or fitness stats.",
      },
    ),
  ],
  [
    c(
      "laptop",
      <LaptopMockupCard />,
      "components/mockups/laptop-mockup-card.tsx",
      "LaptopMockupCard",
      {
        title: "Apple Macbook",
        description:
          "Frosted matte macOS browser window frame with dual-tone toolbar icons, floating tab capsule, lifted white viewport sheet, and a smooth bottom fade.",
        usage:
          '<LaptopMockupCard domain="opensourceui.in" path="/components" />',
      },
    ),
    c(
      "phone",
      <PhoneMockupCard variant="orange" />,
      "components/mockups/phone-mockup-card.tsx",
      "PhoneMockupCard",
      {
        title: "Apple iPhone",
        description:
          "iPhone 15 Pro frame with Dynamic Island and a full-screen preview slot. Pass variant for purple, orange, white, titanium, or cherry finishes. Use visibleRatio to crop from the top, and showDynamicIsland to toggle the island and camera.",
        usage:
          '<PhoneMockupCard variant="orange" visibleRatio={2 / 3} showDynamicIsland={false} />',
      },
    ),
  ],
  [
    c(
      "ipad",
      <IpadMockupCard variant="yellow" />,
      "components/mockups/tablet-mockup-card.tsx",
      "IpadMockupCard",
      {
        title: "Apple iPad",
        description:
          "iPad Air frame with metallic bezel, top-edge buttons, and a full-screen preview slot. Pass variant for space gray, space black, silver, starlight, blue, purple, pink, or yellow finishes. Use visibleRatio to crop from the top, and showCamera to toggle the front camera dot.",
        usage:
          '<IpadMockupCard variant="yellow" visibleRatio={2 / 3} showCamera={false} />',
      },
    ),
    c(
      "apple-watch",
      <AppleWatchMockupCard variant="black" />,
      "components/mockups/apple-watch-mockup-card.tsx",
      "AppleWatchMockupCard",
      {
        title: "Apple Watch",
        description:
          "Apple Watch frame with sport band and a rounded display slot for your UI. Pass variant for black, silver, titanium, starlight, blue, gold, or rose finishes.",
        usage: '<AppleWatchMockupCard variant="black" />',
      },
    ),
  ],
  [
    c(
      "browser",
      <BrowserMockupCard />,
      "components/mockups/browser-mockup-card.tsx",
      "BrowserMockupCard",
      {
        title: "Apple Browser",
        description:
          "Desktop browser chrome with traffic lights and a URL bar framing your website screenshot. Pass theme for light, dark, or transparent chrome.",
        usage:
          '<BrowserMockupCard theme="dark" url="yoursite.com/dashboard" />',
      },
    ),
    c(
      "ipod",
      <IpodMockupCard variant="black" />,
      "components/mockups/apple-ipod-mockup-card.tsx",
      "IpodMockupCard",
      {
        title: "Apple iPod",
        description:
          "Classic iPod frame with a screen slot and click wheel â€” silver, black, white, pink, blue, green, or red finishes. Drop any UI into the screen area.",
        usage:
          '<IpodMockupCard variant="black">{screenContent}</IpodMockupCard>',
      },
    ),
  ],
  [
    c(
      "notepad",
      <NotepadCard />,
      "components/text/notepad-card.tsx",
      "NotepadCard",
      {
        description:
          "Sticky notepad with an italic quote, author line, and checkbox task list. Bookmark ribbon on top â€” good for editorial or productivity layouts.",
        usage:
          '<NotepadCard title="Note to self" quote="Your quote here" author="Name" checklist={["One", "Two"]} />',
      },
    ),
    c(
      "thermal-receipt",
      <ThermalReceiptCard />,
      "components/text/thermal-receipt-card.tsx",
      "ThermalReceiptCard",
      {
        description:
          "Monospace receipt with line items, tax, total, perforated edges, and a QR footer. Reads like paper from a real register.",
      },
    ),
  ],
  [
    c(
      "instagram-post",
      <InstagramPostCard />,
      "components/socials/instagram-post-card.tsx",
      "InstagramPostCard",
      {
        description:
          "Full Instagram post layout â€” header, square image, action icons, like count, caption, and timestamp. Looks native, props for your content.",
        usage:
          '<InstagramPostCard username="you" caption="Your caption" avatar="/avatar.png" postImage="/post.jpg" />',
      },
    ),
    c(
      "threads-post",
      <ThreadsPostCard />,
      "components/socials/threads-post-card.tsx",
      "ThreadsPostCard",
      {
        description:
          "Threads-style post with avatar thread line, text, optional image, and engagement counts. Like toggles on tap.",
        usage:
          '<ThreadsPostCard username="you" content="Your thread text" avatar="/avatar.png" />',
      },
    ),
  ],
  [
    c(
      "twitter-post",
      <TwitterPostCard />,
      "components/socials/twitter-post-card.tsx",
      "TwitterPostCard",
      {
        description:
          "Tweet card with avatar, handle, timestamp, hashtags, and full engagement row. For social embeds, mockups, or feed previews.",
      },
    ),
  ],
  [
    c(
      "github-contribution",
      <GithubContributionCard />,
      "components/socials/github-contribution.tsx",
      "GithubContributionCard",
      {
        description:
          "GitHub-style contribution heatmap with year selector, total count, and Less/More legend. Pulls real data when you pass a username.",
        usage: '<GithubContributionCard username="your-handle" year={2026} />',
      },
    ),
  ],
  [
    c(
      "apple-notification",
      <AppleNotificationBanner />,
      "components/notifications/apple-notification-banner.tsx",
      "AppleNotificationBanner",
      {
        description:
          "Frosted iOS notification with app name, sender, message, and avatar â€” dismisses with animation and can be triggered again via button.",
        usage:
          '<AppleNotificationBanner title="Messages" sender="Sarah" message="Hey!" avatarSrc="/avatar.png" />',
      },
    ),
    c(
      "email-notification",
      <EmailNotificationBanner />,
      "components/notifications/email-notification-banner.tsx",
      "EmailNotificationBanner",
      {
        description:
          "Mail alert on the iOS grid â€” sender avatar, app name header, natural from: subject â€” preview body line.",
        usage:
          '<EmailNotificationBanner appName="Mail" from="Alex" subject="Re: roadmap" preview="Two notes on the timeline..." />',
      },
    ),
  ],
  [
    c(
      "system-alert",
      <SystemAlertBanner />,
      "components/notifications/system-alert-banner.tsx",
      "SystemAlertBanner",
      {
        description:
          "Settings-style iOS alert â€” amber app tile, title: description in one natural line. For storage, limits, and warnings.",
        usage:
          '<SystemAlertBanner appName="Settings" title="Storage" description="Your device is almost full." />',
      },
    ),
    c(
      "chat-bubble-notification",
      <ChatBubbleNotificationBanner />,
      "components/notifications/chat-bubble-notification-banner.tsx",
      "ChatBubbleNotificationBanner",
      {
        description:
          "Messenger-style bubble â€” small avatar, sender name, rounded message bubble with a flat tail corner.",
        usage:
          '<ChatBubbleNotificationBanner sender="Maya" message="Running 5 min late" />',
      },
    ),
    c(
      "deploy-notification",
      <DeployNotificationBanner />,
      "components/notifications/deploy-notification-banner.tsx",
      "DeployNotificationBanner",
      {
        description:
          "Deploy alert on the iOS grid â€” Vercel triangle tile, short status line with project, branch, and duration.",
        usage:
          '<DeployNotificationBanner appName="Vercel" project="app-ui" branch="main" duration="42s" />',
      },
    ),
  ],
  [
    c(
      "calendar-reminder-notification",
      <CalendarReminderNotificationBanner />,
      "components/notifications/calendar-reminder-notification-banner.tsx",
      "CalendarReminderNotificationBanner",
      {
        description:
          "Calendar reminder on the iOS grid â€” red app tile, event name, and time until it starts.",
        usage:
          '<CalendarReminderNotificationBanner event="Design review" when="in 15 minutes" />',
      },
    ),
    c(
      "payment-notification",
      <PaymentNotificationBanner />,
      "components/notifications/payment-notification-banner.tsx",
      "PaymentNotificationBanner",
      {
        description:
          "Payment received on the iOS grid â€” emerald tile, amount, and sender name.",
        usage:
          '<PaymentNotificationBanner amount="$128.00" from="Acme Corp" />',
      },
    ),
    c(
      "incoming-call-notification",
      <IncomingCallNotificationBanner />,
      "components/notifications/incoming-call-notification-banner.tsx",
      "IncomingCallNotificationBanner",
      {
        description:
          "Incoming call card â€” large avatar, caller name, FaceTime label, Accept and Decline buttons.",
        usage:
          '<IncomingCallNotificationBanner caller="Sarah Chen" callType="FaceTime Audio" />',
      },
    ),
  ],
  [
    c(
      "delivery-notification",
      <DeliveryNotificationBanner />,
      "components/notifications/delivery-notification-banner.tsx",
      "DeliveryNotificationBanner",
      {
        description:
          "Shipping update â€” package icon, delivery status, ETA, and order number in a compact row.",
        usage:
          '<DeliveryNotificationBanner status="Out for delivery" eta="Arriving today by 6:15 PM" orderId="#4821" />',
      },
    ),
    c(
      "user-menu",
      <UserMenuDropdown />,
      "components/dropdowns/user-menu-dropdown.tsx",
      "UserMenuDropdown",
      {
        description:
          "Account pill with avatar, name, and email that opens into profile, settings, messages, and sign out. The header dropdown every SaaS app needs, with keyboard shortcut labels.",
        usage:
          '<UserMenuDropdown userName="Your Name" userEmail="you@email.com" avatarSrc="/avatar.png" />',
      },
    ),
  ],
  [
    c(
      "notification",
      <NotificationDropdown />,
      "components/dropdowns/notification-dropdown.tsx",
      "NotificationDropdown",
      {
        description:
          "Square bell trigger with a gray inset tray â€” each notification is a small bordered card inside the panel.",
        usage:
          "<NotificationDropdown onNotificationClick={(n) => console.log(n.id)} />",
      },
    ),
    c(
      "filter-sort",
      <FilterSortDropdown />,
      "components/dropdowns/filter-sort-dropdown.tsx",
      "FilterSortDropdown",
      {
        description:
          "Native select-style box â€” dropdown is flush below the trigger with matching width and a left-border active state.",
        usage:
          '<FilterSortDropdown value="newest" onValueChange={(o) => console.log(o.id)} />',
      },
    ),
  ],
  [
    c(
      "linked-in-profile",
      <LinkedInProfileCard />,
      "components/socials/linked-in-profile-card.tsx",
      "LinkedInProfileCard",
      {
        description:
          "LinkedIn profile card with cover photo, avatar, headline, stats, bio, and Connect/Message buttons. Professional social, component-sized.",
      },
    ),
    c(
      "facebook-post",
      <FacebookPostCard />,
      "components/socials/facebook-post-card.tsx",
      "FacebookPostCard",
      {
        description:
          "Facebook feed post with reactions, comments, share counts, optional image, and the full action bar. Familiar layout, your content.",
      },
    ),
    c(
      "twitter-profile",
      <TwitterProfileCard />,
      "components/socials/twitter-profile-card.tsx",
      "TwitterProfileCard",
      {
        description:
          "Twitter/X profile with cover, avatar, bio, location, website link, and follower counts. Follow button included.",
      },
    ),
  ],

  [
    c(
      "journal-writing",
      <JournalWritingCard />,
      "components/text/journal-writing-card.tsx",
      "JournalWritingCard",
      {
        description:
          "Journal card with title, date header, editable textarea, live word count, and saving status. The writing flow, not just a static textarea mockup.",
      },
    ),
  ],
  [
    c(
      "github-repo",
      <GitHubRepoCard />,
      "components/socials/github-repo-card.tsx",
      "GitHubRepoCard",
      {
        description:
          "GitHub repo card with owner, description, language dot, star/fork counts, and a toggleable Star button. Open source landing pages, simplified.",
      },
    ),
    c(
      "linked-in-post",
      <LinkedInPostCard />,
      "components/socials/linked-in-post-card.tsx",
      "LinkedInPostCard",
      {
        description:
          "LinkedIn feed post with headline, body text, link preview card, reaction counts, and like/comment/repost/send actions.",
      },
    ),
  ],
  [
    c(
      "transform-box-frame",
      <TransformBoxFrame
        skeleton
        width={320}
        height={320}
        lineColor="#737373"
        handleColor="#171717"
        className="max-w-none"
      />,
      "components/frames/transform-box-frame.tsx",
      "TransformBoxFrame",
      {
        title: "Transform Box Frame",
        description:
          "Design-tool bounding box with separate line and handle colors â€” defaults to all black; pass lineColor and handleColor for dual-tone frames.",
        usage:
          '<TransformBoxFrame width={320} height={320} lineColor="#737373" handleColor="#171717"><img src="/photo.jpg" alt="" /></TransformBoxFrame>',
      },
    ),
    c(
      "transform-plus-frame",
      <TransformPlusFrame
        skeleton
        width={320}
        height={320}
        lineColor="#737373"
        handleColor="#171717"
        className="max-w-none"
      />,
      "components/frames/transform-plus-frame.tsx",
      "TransformPlusFrame",
      {
        title: "Transform Plus Frame",
        description:
          "Bounding box with plus corner handles â€” thicker handle strokes than border lines. Defaults to all black; pass lineColor and handleColor for dual-tone frames.",
        usage:
          '<TransformPlusFrame width={320} height={320} lineColor="#737373" handleColor="#171717"><img src="/photo.jpg" alt="" /></TransformPlusFrame>',
      },
    ),
    c(
      "sticky-note-polaroid-frame",
      <StickyNotePolaroidFrame
        skeleton
        noteBody="open studio this weekend â€” drop by anytime"
        noteFooter="details @bidyut.cc"
        className="max-w-none"
      />,
      "components/frames/sticky-note-polaroid-frame.tsx",
      "StickyNotePolaroidFrame",
      {
        title: "Sticky Note Polaroid Frame",
        description:
          "Polaroid-style frame with a paper-clipped sticky note overlay â€” pass noteHeader, noteBody, noteFooter, and any image or video as children.",
        usage:
          '<StickyNotePolaroidFrame noteBody="open studio this weekend" noteFooter="details @bidyut.cc"><img src="/photo.jpg" alt="" /></StickyNotePolaroidFrame>',
      },
    ),
    c(
      "hard-shadow-polaroid-frame",
      <HardShadowPolaroidFrame
        skeleton
        caption="Bidyut Kundu"
        className="max-w-none"
      />,
      "components/frames/hard-shadow-polaroid-frame.tsx",
      "HardShadowPolaroidFrame",
      {
        title: "Hard Shadow Polaroid Frame",
        description:
          "Polaroid frame with a crisp inner border, thick caption chin, and hard offset shadow â€” pass caption and any image or video as children.",
        usage:
          '<HardShadowPolaroidFrame caption="Bidyut Kundu"><img src="/photo.jpg" alt="" /></HardShadowPolaroidFrame>',
      },
    ),
    c(
      "circle-cut-frame",
      <CircleCutFrame
        skeleton
        width={320}
        height={320}
        frameColor="#d4d4d4"
        className="max-w-none"
      />,
      "components/frames/circle-cut-frame.tsx",
      "CircleCutFrame",
      {
        title: "Circle Cut Frame",
        description:
          "Ticket-style frame with circle-cut edges on all sides â€” defaults to white; pass width, height, frameColor, and any image, video, or content as children.",
        usage:
          '<CircleCutFrame width={320} height={320} frameColor="#d4d4d4"><img src="/photo.jpg" alt="" /></CircleCutFrame>',
      },
    ),
  ],
  [],
  [
    c(
      "annotated-text",
      <AnnotatedTextShowcase />,
      "components/text/annotated-text.tsx",
      "AnnotatedText",
      {
        description:
          "Hand-drawn text annotations â€” wavy underlines, highlights, arrows, brackets, and more. Pass variant and optional color to style any inline label or callout.",
        usage: ANNOTATED_TEXT_USAGE,
      },
    ),
  ],
  [
    c(
      "otp-boxed-input",
      <OtpBoxedInput expectedValue="123456" />,
      "components/otp/otp-boxed-input.tsx",
      "OtpBoxedInput",
      {
        description:
          "Full email verification card with icon header, destination text, animated square cells, progress dots, shake-on-error, and resend countdown.",
        usage: '<OtpBoxedInput expectedValue="482910"',
      },
    ),
    c(
      "otp-underline-input",
      <OtpUnderlineInput expectedValue="123456" />,
      "components/otp/otp-underline-input.tsx",
      "OtpUnderlineInput",
      {
        description:
          "Editorial underline OTP with serif heading and animated focus rules. Same edge-case handling as boxed â€” typing, delete, paste, and one-time-code autocomplete.",
        usage:
          '<OtpUnderlineInput length={6} label="Enter code" onComplete={handleVerify} />',
      },
    ),
  ],
  [
    c(
      "text-field-input",
      <TextFieldInput
        label="Full name"
        placeholder="Jane Cooper"
        hint="As shown on your government ID."
      />,
      "components/inputs/text-field-input.tsx",
      "TextFieldInput",
      {
        description:
          "Standard labeled text field with hint and error states. Supports all native input types, required marker, disabled, and full a11y wiring.",
        usage:
          '<TextFieldInput label="Email" type="email" required error={!valid} errorMessage="Invalid email." />',
      },
    ),
    c(
      "search-input",
      <SearchInput defaultValue="" placeholder="Search componentsâ€¦" />,
      "components/inputs/search-input.tsx",
      "SearchInput",
      {
        description:
          "Search field with leading icon and clear button. Controlled or uncontrolled value, hidden native cancel, and keyboard-friendly reset.",
        usage:
          '<SearchInput value={query} onChange={setQuery} onClear={() => setQuery("")} hint="Filter by name or category." />',
      },
    ),
    c(
      "password-field-input",
      <form className="w-full">
        <input
          type="text"
          name="username"
          autoComplete="username"
          defaultValue=""
          readOnly
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
        />
        <PasswordFieldInput placeholder="Enter password" />
      </form>,
      "components/inputs/password-field-input.tsx",
      "PasswordFieldInput",
      {
        description:
          "Password input with show/hide toggle, hint text, and error state. Keeps autocomplete defaults and accessible visibility control.",
        usage:
          '<PasswordFieldInput label="Password" required autoComplete="new-password" error={weak} />',
      },
    ),
  ],
  [
    c(
      "textarea-field-input",
      <TextareaFieldInput
        placeholder="Tell us about your projectâ€¦"
        defaultValue=""
      />,
      "components/inputs/textarea-field-input.tsx",
      "TextareaFieldInput",
      {
        description:
          "Multiline field with live character count, max length guard, resize support, and the same label/hint/error pattern as text fields.",
        usage:
          '<TextareaFieldInput label="Bio" maxLength={280} showCount value={bio} onChange={setBio} />',
      },
    ),
    c(
      "input-group-field",
      <InputGroupField prefix="https://" placeholder="opensourceui.in" />,
      "components/inputs/input-group-field.tsx",
      "InputGroupField",
      {
        description:
          "Grouped input with prefix and suffix slots â€” URLs, currency, units. Wrapper border highlights on focus; inputs use border-only focus with ring-0.",
        usage:
          '<InputGroupField label="Price" prefix="$" suffix="USD" type="number" min={0} />',
      },
    ),
    c(
      "floating-label-field-input",
      <FloatingLabelFieldInput hint="We never share your email." />,
      "components/inputs/floating-label-field-input.tsx",
      "FloatingLabelFieldInput",
      {
        description:
          "Outlined floating label that rests on the border notch when focused or filled â€” matches Material-style fields with autofill detection.",
        usage:
          '<FloatingLabelFieldInput label="Work email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />',
      },
    ),
  ],
  [
    c(
      "select-field-input",
      <SelectFieldInput hint="Shipping rates vary by region." />,
      "components/inputs/select-field-input.tsx",
      "SelectFieldInput",
      {
        description:
          "Custom listbox select with styled dropdown, keyboard navigation, click-outside close, and hidden input for native form posts.",
        usage:
          '<SelectFieldInput label="Country" name="country" value={country} onValueChange={setCountry} options={countries} />',
      },
    ),
    c(
      "phone-field-input",
      <PhoneFieldInput />,
      "components/inputs/phone-field-input.tsx",
      "PhoneFieldInput",
      {
        description:
          "Phone field with dial-code prefix and live US-style formatting. Returns raw digits via onChange for validation and API calls.",
        usage:
          '<PhoneFieldInput dialCode="+44" required onChange={(digits) => setPhone(digits)} />',
      },
    ),
    c(
      "checkbox-field-input",
      <CheckboxFieldInput hint="You can unsubscribe at any time." />,
      "components/inputs/checkbox-field-input.tsx",
      "CheckboxFieldInput",
      {
        description:
          "Accessible checkbox with custom mark, inline label, hint, and error. Controlled or uncontrolled checked state.",
        usage:
          "<CheckboxFieldInput required checked={accepted} onCheckedChange={setAccepted} error={!accepted} />",
      },
    ),
  ],
  [
    c(
      "switch-field-input",
      <SwitchFieldInput defaultChecked />,
      "components/inputs/switch-field-input.tsx",
      "SwitchFieldInput",
      {
        description:
          "Toggle switch with role=switch, keyboard support, hidden input for forms, and label/hint/error layout.",
        usage:
          '<SwitchFieldInput label="Dark mode" checked={enabled} onCheckedChange={setEnabled} name="dark-mode" />',
      },
    ),
  ],
  [
    c(
      "combobox-field-input",
      <ComboboxFieldInput hint="Type to filter the list." />,
      "components/inputs/combobox-field-input.tsx",
      "ComboboxFieldInput",
      {
        description:
          "Searchable combobox with filtered listbox, keyboard navigation, click-outside close, and hidden field for form posts.",
        usage:
          '<ComboboxFieldInput label="City" options={cities} value={city} onValueChange={setCity} />',
      },
    ),
    c(
      "radio-group-field-input",
      <RadioGroupFieldInput />,
      "components/inputs/radio-group-field-input.tsx",
      "RadioGroupFieldInput",
      {
        description:
          "Card-style radio group for checkout and settings flows. Vertical or horizontal layout, descriptions, and arrow-key navigation.",
        usage:
          '<RadioGroupFieldInput name="payment" value={method} onValueChange={setMethod} options={methods} />',
      },
    ),
    c(
      "file-upload-field-input",
      <FileUploadFieldInput />,
      "components/inputs/file-upload-field-input.tsx",
      "FileUploadFieldInput",
      {
        description:
          "Card-style file upload with drag-and-drop zone, browse button, format/size hints, typed file rows, and remove actions.",
        usage:
          '<FileUploadFieldInput accept=".pdf,.png" multiple maxFiles={3} onFilesChange={setFiles} />',
      },
    ),
  ],
  [
    c(
      "date-field-input",
      <DateFieldInput hint="Must match your ID document." />,
      "components/inputs/date-field-input.tsx",
      "DateFieldInput",
      {
        description:
          "Custom calendar popover with month navigation, today shortcut, min/max limits, and styled day grid â€” no native browser picker.",
        usage:
          '<DateFieldInput label="Start date" required min="2026-01-01" value={date} onValueChange={setDate} name="start-date" />',
      },
    ),
  ],
  [
    c(
      "login-form",
      <LoginForm />,
      "components/forms/login-form.tsx",
      "LoginForm",
      {
        description:
          "Production login form with email/password validation, remember me, show password, loading state, and forgot-password link.",
        usage: "<LoginForm onSubmit={async (values) => signIn(values)} />",
      },
    ),
    c(
      "signup-form",
      <SignupForm />,
      "components/forms/signup-form.tsx",
      "SignupForm",
      {
        description:
          "Registration form with name, email, password strength rules, confirm password match, and required terms acceptance.",
        usage: "<SignupForm onSubmit={async (values) => register(values)} />",
      },
    ),
    c(
      "contact-form",
      <ContactForm />,
      "components/forms/contact-form.tsx",
      "ContactForm",
      {
        description:
          "Contact form with honeypot spam guard, character count, field validation, loading state, and success confirmation screen.",
        usage:
          "<ContactForm onSubmit={async (values) => sendMessage(values)} />",
      },
    ),
  ],
  [
    c(
      "newsletter-form",
      <NewsletterForm />,
      "components/forms/newsletter-form.tsx",
      "NewsletterForm",
      {
        description:
          "Email subscribe form with inline button, validation, privacy note, and inline success message â€” built for footers and landing pages.",
        usage:
          "<NewsletterForm onSubmit={async (email) => subscribe(email)} />",
      },
    ),
    c(
      "forgot-password-form",
      <ForgotPasswordForm />,
      "components/forms/forgot-password-form.tsx",
      "ForgotPasswordForm",
      {
        description:
          "Password reset request form with email validation, loading state, success screen, and back-to-login navigation.",
        usage:
          "<ForgotPasswordForm onSubmit={async (email) => requestReset(email)} />",
      },
    ),
  ],
  [
    c(
      "text-loader",
      <TextLoader text="Searching" />,
      "components/loaders/text-loader.tsx",
      "TextLoader",
      {
        title: "Text Loader",
        description:
          "Animated text loader with a spinning color orb and smooth motion shimmer across the text. Pass text, variant, and textColor to match your UI.",
        usage:
          '<TextLoader text="Searching" variant="ocean" textColor="#171717" />',
      },
    ),
  ],
  [
    c(
      "sunrise-horizon-background",
      <SunriseHorizonBackground className="flex h-full min-h-96 w-full items-center justify-center md:min-h-120">
        <p className="font-sans text-sm font-medium tracking-tight text-neutral-900/75">
          Your content
        </p>
      </SunriseHorizonBackground>,
      "components/background/sunrise-horizon-background.tsx",
      "SunriseHorizonBackground",
      {
        title: "Sunrise Horizon",
        description:
          "Warm dawn sky with peach horizon bands, a soft sun glow, and cool teal lift at the base â€” editorial hero sections and landing pages.",
        usage:
          '<SunriseHorizonBackground className="min-h-screen p-8"><h1>Morning</h1></SunriseHorizonBackground>',
      },
    ),
    c(
      "dark-carbon-spotlight-background",
      <DarkCarbonSpotlightBackground className="flex h-full min-h-96 w-full items-center justify-center md:min-h-120">
        <p className="font-sans text-sm font-medium tracking-tight text-neutral-100/80">
          Your content
        </p>
      </DarkCarbonSpotlightBackground>,
      "components/background/dark-carbon-spotlight-background.tsx",
      "DarkCarbonSpotlightBackground",
      {
        title: "Dark Carbon Spotlight",
        description:
          "Carbon black stage with a soft overhead spotlight and vignette â€” product reveals, keynotes, and gallery dark modes.",
        usage:
          '<DarkCarbonSpotlightBackground className="min-h-screen p-8"><h1 className="text-neutral-100">Reveal</h1></DarkCarbonSpotlightBackground>',
      },
    ),
    c(
      "pixel-fade-background",
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-white">
        <PixelFadeBackground squareSize={7} gap={3} fadeSpan={1} />
      </div>,
      "components/background/pixel-fade-background.tsx",
      "PixelFadeBackground",
      {
        title: "Pixel Fade",
        description:
          "Ambient micro-square mosaic that gently shimmers and fades from any edge â€” stays scoped inside its parent container without sticking to the viewport.",
        usage:
          '<section className="relative min-h-screen overflow-hidden"><PixelFadeBackground /></section>',
      },
    ),
    c(
      "garden-butterflies-background",
      <div className="relative flex h-full min-h-96 w-full items-center justify-center overflow-hidden bg-white md:min-h-120">
        <GardenButterfliesBackground />
        <p className="relative z-10 font-sans text-sm font-medium tracking-tight text-neutral-900/75">
          Your content
        </p>
      </div>,
      "components/background/garden-butterflies-background.tsx",
      "GardenButterfliesBackground",
      {
        title: "Garden Butterflies",
        description:
          "Interactive vector meadow with swaying wildflowers and solid-color butterflies that flutter, glide, and perch inside their container.",
        usage:
          '<section className="relative min-h-screen overflow-hidden"><GardenButterfliesBackground /></section>',
        isNew: true,
      },
    ),
    c(
      "ascii-field-background",
      <div className="relative flex h-full min-h-96 w-full items-center justify-center overflow-hidden bg-white md:min-h-120">
        <AsciiFieldBackground theme="light" position="absolute" />
        <p className="relative z-10 font-sans text-sm font-medium tracking-tight text-neutral-900/75">
          Your content
        </p>
      </div>,
      "components/background/AsciiFieldBackground.tsx",
      "AsciiFieldBackground",
      {
        title: "ASCII Field",
        description:
          "Interactive drifting ASCII character field with a spring-driven cursor wake and quiet center pocket â€” dark and light hero backdrops.",
        usage:
          '<section className="relative min-h-screen overflow-hidden bg-white"><AsciiFieldBackground theme="light" position="absolute" /></section>',
      },
    ),
    c(
      "koi-pond-background",
      <div className="relative flex h-full min-h-96 w-full items-center justify-center overflow-hidden bg-white md:min-h-120">
        <KoiPondBackground />
        <p className="relative z-10 font-sans text-sm font-medium tracking-tight text-neutral-900/75">
          Your content
        </p>
      </div>,
      "components/background/KoiPondBackground.tsx",
      "KoiPondBackground",
      {
        title: "Koi Pond",
        description:
          "Animated vector koi pond with swimming koi, lily pads, lotus blooms, and water ripples â€” calm hero and section backgrounds.",
        usage:
          '<section className="relative min-h-screen overflow-hidden"><KoiPondBackground /></section>',
        isNew: true,
      },
    ),
    c(
      "snowfall-background",
      <div className="relative flex h-full min-h-96 w-full flex-col items-center justify-center gap-1 overflow-hidden bg-neutral-950 md:min-h-120">
        <SnowfallBackground position="absolute" theme="dark" />
        <p className="relative z-10 font-sans text-sm font-medium tracking-tight text-neutral-100/85">
          Your content
        </p>
        <p className="relative z-10 font-sans text-xs text-neutral-400">
          Double-click for more snowfall
        </p>
      </div>,
      "components/background/snowfall-background.tsx",
      "SnowfallBackground",
      {
        title: "Snowfall",
        description:
          "Interactive canvas snowfall with soft drifting flakes, crystal snowflakes, cursor breeze, click bursts, and hold-to-swirl vortex for light or dark pages.",
        usage:
          '<section className="relative min-h-screen overflow-hidden"><SnowfallBackground position="absolute" /></section>',
      },
    ),
    c(
      "paper-planes-background",
      <div className="relative flex h-full min-h-96 w-full flex-col items-center justify-center gap-1 overflow-hidden bg-white md:min-h-120">
        <PaperPlanesBackground contained />
        <p className="relative z-10 font-sans text-sm font-medium tracking-tight text-neutral-900/75">
          Your content
        </p>
        <p className="relative z-10 font-sans text-xs text-neutral-500">
          Drag &amp; release to launch a paper plane
        </p>
      </div>,
      "components/background/paper-planes-background.tsx",
      "PaperPlanesBackground",
      {
        title: "Paper Planes",
        description:
          "Interactive 3D origami paper planes gliding across light or dark surfaces with contrails, thermal cursor updrafts, and drag-to-launch gestures.",
        usage:
          '<section className="relative min-h-screen overflow-hidden"><PaperPlanesBackground contained /></section>',
      },
    ),
    c(
      "blossom-breeze-background",
      <div className="relative flex h-full min-h-96 w-full flex-col items-center justify-center gap-1 overflow-hidden bg-white md:min-h-120">
        <BlossomBreezeBackground contained />
        <p className="relative z-10 font-sans text-sm font-medium tracking-tight text-neutral-900/75">
          Your content
        </p>
        <p className="relative z-10 font-sans text-xs text-neutral-500">
          Hover &amp; click to shake petals
        </p>
      </div>,
      "components/background/blossom-breeze-background.tsx",
      "BlossomBreezeBackground",
      {
        title: "Blossom Breeze",
        description:
          "Interactive botanical branch and petal canvas with cursor air currents, branch rustling, and click-to-shake blossoms for light or dark heroes and footers.",
        usage:
          '<section className="relative min-h-screen overflow-hidden"><BlossomBreezeBackground contained /></section>',
      },
    ),
    c(
      "dither-image-background",
      <DitherImageBackground
        src="/images/background/background7.webp"
        mode="luminance"
        reveal="resolve"
        hover="loupe"
        pixelSize={2}
        colorLevels={8}
        className="flex h-full min-h-96 w-full items-center justify-center md:min-h-120"
      />,
      "components/background/dither-image-background.tsx",
      "DitherImageBackground",
      {
        title: "Dither Image",
        description:
          "WebGL Bayer-dithered image and video background with luminance, color, and halftone modes, viewport reveal animations, and cursor loupe focus.",
        usage: `<DitherImageBackground
  src="/images/background/background7.webp"
  mode="luminance"
  reveal="resolve"
  hover="loupe"
  pixelSize={2}
  colorLevels={8}
  className="min-h-screen w-full"
/>`,
        isNew: true,
      },
    ),
  ],
  [
    c(
      "analytics-data-table",
      <AnalyticsDataTable />,
      "components/tables/analytics-data-table.tsx",
      "AnalyticsDataTable",
      {
        title: "Analytics Data Table",
        description:
          "Sortable React data table with live search, animated SVG checkboxes, sliding pagination pill, and a floating bulk action bar.",
        usage: "<AnalyticsDataTable pageSize={5} />",
      },
    ),
    c(
      "expandable-orders-table",
      <ExpandableOrdersTable />,
      "components/tables/expandable-orders-table.tsx",
      "ExpandableOrdersTable",
      {
        title: "Expandable Orders Table",
        description:
          "Accordion order history table with animated status filter tabs and smooth expandable drawers for line items and shipping details.",
        usage: "<ExpandableOrdersTable />",
      },
    ),
    c(
      "team-permissions-table",
      <TeamPermissionsTable />,
      "components/tables/team-permissions-table.tsx",
      "TeamPermissionsTable",
      {
        title: "Team Permissions Table",
        description:
          "Workspace RBAC members table with animated inline role dropdowns, spring 2FA toggles, and confirm-to-remove row transitions.",
        usage: "<TeamPermissionsTable />",
      },
    ),
    c(
      "deployment-logs-table",
      <DeploymentLogsTable />,
      "components/tables/deployment-logs-table.tsx",
      "DeploymentLogsTable",
      {
        title: "Deployment Logs Table",
        description:
          "CI/CD deployments table with live pulsing build indicators, copyable commit SHAs, environment pill filter, and animated stage duration bars.",
        usage: "<DeploymentLogsTable />",
      },
    ),
    c(
      "billing-invoices-table",
      <BillingInvoicesTable />,
      "components/tables/billing-invoices-table.tsx",
      "BillingInvoicesTable",
      {
        title: "Billing Invoices Table",
        description:
          "SaaS billing ledger table with animated year switcher, summary totals strip, pay-now status action, and stateful PDF download feedback.",
        usage: "<BillingInvoicesTable />",
      },
    ),
  ],
  [
    c(
      "expanding-image-accordion",
      <ExpandingImageAccordion items={GALLERY_ITEMS} />,
      "components/accordions/expanding-image-accordion.tsx",
      "ExpandingImageAccordion",
      {
        title: "Expanding Image Accordion",
        description:
          "Horizontal expanding image accordion with critically damped spring flex transitions, keyboard navigation, and optional active captions.",
        usage: "<ExpandingImageAccordion items={GALLERY_ITEMS} />",
      },
    ),
  ],
  [
    c(
      "pixel-world-map",
      <section className="mx-auto w-full">
        <PixelWorldMap theme="light" pixelShape="square" />
      </section>,
      "components/map/pixel-world-map.tsx",
      "PixelWorldMap",
      {
        title: "Pixel World Map",
        description:
          "Interactive pixel-grid world map with Robinson projection, morphing country flag pins, keyboard navigation, and light or dark themes.",
        usage:
          '<section className="mx-auto w-full"><PixelWorldMap theme="light" pixelShape="square" /></section>',
        isNew: true,
      },
    ),
    c(
      "pixel-world-globe",
      <div className="flex w-full items-center justify-center">
        <PixelWorldGlobe
          theme="dark"
          pixelShape="square"
          className="mx-auto max-w-[640px]"
        />
      </div>,
      "components/map/pixel-world-globe.tsx",
      "PixelWorldGlobe",
      {
        title: "Pixel World Globe",
        description:
          "Interactive 3D Fibonacci-sphere pixel world globe with drag-to-spin inertia, scroll rotation, morphing country flag pins, and light or dark themes.",
        usage:
          '<PixelWorldGlobe theme="dark" pixelShape="square" className="mx-auto max-w-[540px]" />',
        isNew: true,
      },
    ),
  ],
  [
    c(
      "liquid-bottom-navbar",
      <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-stone-100 pt-6 pb-24 md:pt-10 md:pb-8">
        <Image
          src="/images/background/background5.webp"
          alt="Botanical leaves backdrop"
          fill
          sizes="(max-width: 768px) 100vw, 900px"
          className="pointer-events-none select-none"
        />
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-1 px-4 text-center"></div>
        <div className="relative z-10 w-full px-2">
          <LiquidBottomNavbarPreview />
        </div>
      </div>,
      "components/navbar/liquid-bottom-navbar.tsx",
      "LiquidBottomNavbar",
      {
        title: "Liquid Bottom Navbar",
        description:
          "Apple-inspired frosted glass bottom navigation pill with fluid Dynamic-Island-style spring expansion, glare sheen, and light or dark themes.",
        usage: `"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  LiquidBottomNavbar,
  type LiquidNavLink,
} from "@/components/navbar/liquid-bottom-navbar";

const NAV_LINKS: LiquidNavLink[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Components", href: "/components" },
  { label: "Templates", href: "/templates" },
  { label: "Settings", href: "/settings" },
];

export default function NavbarDemoPage() {
  const [activeHref, setActiveHref] = useState("/components");

  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-stone-100 font-sans">
      <div className="pointer-events-none fixed inset-0 select-none">
        <Image
          src="/images/background/background7.webp"
          alt="Background"
          fill
          priority
          quality={90}
          sizes="100vw"
          className="object-cover"
        />
      </div>

      <LiquidBottomNavbar
        logo={
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-blue-600 bg-linear-to-br from-blue-400 via-blue-600 to-[#3982FE] text-white">
              O
            </span>
          </Link>
        }
        links={NAV_LINKS}
        activeHref={activeHref}
        theme="light"
        onNavigate={(link) => setActiveHref(link.href)}
      />
    </main>
  );
}`,
        isNew: true,
      },
    ),
  ],
];

// Catalog (auto â€” no need to edit)

export type ShowcaseItem = ReturnType<typeof c>;

export type ShowcaseEntry = Readonly<{
  slug: string;
  title: string;
  category: string;
  file: string;
  exportName: string;
  description: string;
  usage: string;
  isNew?: boolean;
  preview: ReactElement;
}>;

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function categoryFromFile(file: string): string {
  const segment = file.split("/")[1] ?? "components";
  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

export function isInputShowcaseFile(file: string): boolean {
  return file.startsWith("components/inputs/");
}

export function isFormShowcaseFile(file: string): boolean {
  return file.startsWith("components/forms/");
}

export function isTableShowcaseFile(file: string): boolean {
  return file.startsWith("components/tables/");
}

export function isMapShowcaseFile(file: string): boolean {
  return file.startsWith("components/map/");
}

export function isNarrowShowcaseFile(file: string): boolean {
  return isInputShowcaseFile(file) || isFormShowcaseFile(file);
}

export function isBackgroundPatternShowcaseFile(file: string): boolean {
  return file.startsWith("components/background-pattern/");
}

export function isBackgroundGradientShowcaseFile(file: string): boolean {
  return file.startsWith("components/background/");
}

export function isFlushPreviewBackgroundShowcaseFile(file: string): boolean {
  return (
    isBackgroundGradientShowcaseFile(file) ||
    isBackgroundPatternShowcaseFile(file)
  );
}

export function isNavbarShowcaseFile(file: string): boolean {
  return file.startsWith("components/navbar/");
}

export function isFullBleedShowcaseFile(file: string): boolean {
  return (
    isFlushPreviewBackgroundShowcaseFile(file) || isNavbarShowcaseFile(file)
  );
}

export function getShowcasePreviewBackdrop(_file: string): string | undefined {
  void _file;
  return undefined;
}

function buildCatalog(): Record<string, ShowcaseEntry> {
  const catalog: Record<string, ShowcaseEntry> = {};

  for (const row of showcaseRows) {
    for (const item of row) {
      catalog[item.slug] = {
        slug: item.slug,
        exportName: item.exportName,
        file: item.file,
        title: item.title ?? titleFromSlug(item.slug),
        category: categoryFromFile(item.file),
        description:
          item.description ??
          `Copy ${item.exportName} into your app and pass props to match your content.`,
        usage: item.usage ?? `<${item.exportName} />`,
        ...(item.isNew ? { isNew: true as const } : {}),
        preview: item.preview,
      };
    }
  }

  return catalog;
}

const catalog = buildCatalog();

export function getShowcaseEntry(slug: string): ShowcaseEntry | undefined {
  return catalog[slug];
}

export function getAllShowcaseSlugs(): string[] {
  return Object.keys(catalog);
}

export type ShowcaseCategoryGroup = Readonly<{
  category: string;
  items: ShowcaseEntry[];
  isCategoryNew: boolean;
}>;

export type ShowcaseNavEntry = Readonly<Omit<ShowcaseEntry, "preview">>;

export type ShowcaseNavCategoryGroup = Readonly<{
  category: string;
  items: ShowcaseNavEntry[];
  isCategoryNew: boolean;
}>;

export function isShowcaseCategoryAllNew(
  items: readonly { isNew?: boolean }[],
): boolean {
  return items.length > 0 && items.every((item) => item.isNew);
}

export function shouldShowShowcaseItemNewBadge(
  item: { isNew?: boolean },
  categoryIsAllNew: boolean,
): boolean {
  return Boolean(item.isNew) && !categoryIsAllNew;
}

function withCategoryNew(
  category: string,
  items: ShowcaseEntry[],
): ShowcaseCategoryGroup {
  const isCategoryNew = isShowcaseCategoryAllNew(items);

  return {
    category,
    items,
    isCategoryNew,
  };
}

export function getShowcaseByCategory(): ShowcaseCategoryGroup[] {
  const groups = new Map<string, ShowcaseEntry[]>();

  for (const slug of getAllShowcaseSlugs()) {
    const entry = catalog[slug];
    const items = groups.get(entry.category) ?? [];
    items.push(entry);
    groups.set(entry.category, items);
  }

  return Array.from(groups.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([category, items]) =>
      withCategoryNew(
        category,
        [...items].sort((a, b) => a.title.localeCompare(b.title)),
      ),
    );
}

export function getShowcaseNavByCategory(): ShowcaseNavCategoryGroup[] {
  return getShowcaseByCategory().map((group) => ({
    category: group.category,
    isCategoryNew: group.isCategoryNew,
    items: group.items.map((entry) => {
      const { preview, ...item } = entry;
      void preview;
      return item;
    }),
  }));
}
