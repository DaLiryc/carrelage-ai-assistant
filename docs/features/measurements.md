<!-- This file documents the measurements feature -->

# Measurements Feature

The measurements feature allows users to input room dimensions and tile specifications.

## Room Measurements

Users can input the following room dimensions (all in meters):

- Room Shape (Rectangle, Square, L-Shaped, Custom)
- Room Width (m)
- Room Length (m)
- Additional dimensions for L-shaped rooms (Extension 1 Width, Extension 1 Length, both in meters)

## Tile and Grout Measurements

Users can input the following tile and grout specifications (all in meters):

- Tile Width (m)
- Tile Length (m)
- Grout Size (m)

These values are used to calculate material estimates and generate cutting guides.

## Data Flow

1. User enters room and tile/grout measurements in the `MeasurementsScreen` (all in meters).
2. On continue, the data is packaged into a `ProjectData` object.
3. The `ProjectData` object (including `tileConfig`) is passed to the `Preview` screen. 