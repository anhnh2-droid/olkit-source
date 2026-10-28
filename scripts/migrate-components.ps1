#!/usr/bin/env pwsh
# Script to batch migrate all components to secondary entry points

$components = @(
  "accordion",
  "alert",
  "alert-dialog",
  "app-header",
  "app-nav",
  "aspect-ratio",
  # "avatar",  # Already migrated
  # "badge",   # Already migrated
  "banner",
  "bottom-nav",
  "breadcrumb",
  # "button",  # Already migrated
  "button-group",
  # "card",    # Already migrated
  "carousel",
  "chart",
  "chat-bubble",
  "clipboard",
  "collapse",
  "command",
  "datepicker",
  "device-mockup",
  "drawer",
  "dropdown",
  "empty",
  "footer",
  "frame",
  "gallery",
  "image-preview",
  "item",
  "jumbotron",
  "kbd",
  "list-group",
  "logo",
  "menubar",
  # "modal",   # Already migrated
  "navbar",
  "pagination",
  "pattern",
  "popover",
  "progress",
  "rating",
  "resizable",
  "scroll-area",
  "scrollspy",
  "separator",
  "sidebar",
  # "skeleton", # Already migrated
  "speed-dial",
  "spinner",
  "stepper",
  # "table",    # Already migrated
  "tabs",
  "timeline",
  "toast",
  # "tooltip"   # Already migrated
)

$formsComponents = @(
  "autocomplete",
  "checkbox",
  "checkbox-radio-form",
  "checkbox-radio-group",
  "file-input",
  "file-upload",
  "helper",
  "input",
  "input-counter",
  "label",
  "otp-input",
  "radio",
  "range",
  "rich-text-editor",
  "segmented",
  "select",
  "tag-input",
  "textarea",
  "timepicker",
  "toggle",
  "toggle-group",
  "toggle-input"
)

Write-Host "Total components to migrate: $($components.Count + $formsComponents.Count)"
Write-Host "Regular components: $($components.Count)"
Write-Host "Form components: $($formsComponents.Count)"
