using Microsoft.Win32;
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Globalization;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;

#if SHIELD_AGENT
[assembly: AssemblyTitle("ASAPs Shield")]
[assembly: AssemblyDescription("ASAPs Shield - FiveM & System Protection")]
[assembly: AssemblyProduct("ASAPs Shield")]
#elif INSTANCE2
[assembly: AssemblyTitle("Discord Phoenix 2")]
[assembly: AssemblyDescription("Discord Phoenix 2 Launcher & Updater")]
[assembly: AssemblyProduct("Discord Phoenix 2")]
#else
[assembly: AssemblyTitle("Discord Phoenix")]
[assembly: AssemblyDescription("Discord Phoenix Launcher & Updater")]
[assembly: AssemblyProduct("Discord Phoenix")]
#endif
[assembly: AssemblyCompany("ASAPs")]
[assembly: AssemblyVersion("9.1.0.0")]
[assembly: AssemblyFileVersion("9.1.0.0")]

static class Program {
    const string BASE_URL = "https://github.com/ASAPs-APP/discord-phoenix/releases/latest/download";
    const string VERSION_URL = BASE_URL + "/version.json";
    const string DOWNLOAD_URL = BASE_URL + "/discord-phoenix.zip";
    const string LAUNCHER_VERSION = "9.1";
    const string STATS_PING_URL = "https://discord-phoenix-sg.onrender.com/api/stats/ping";
    const string SHIELD_URL = BASE_URL + "/ASAPsShield.exe";
    const string RUN_KEY = @"Software\Microsoft\Windows\CurrentVersion\Run";

#if INSTANCE2
    static readonly bool IS_SECOND = true;
    const string APP_NAME = "Discord Phoenix 2";
    const string SETUP_TITLE = "Discord Phoenix 2";
    const string UNINSTALL_KEY = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\DiscordPhoenix2";
    const string RUN_VALUE = "DiscordPhoenix2";
    const string LAUNCHER_URL = BASE_URL + "/DiscordPhoenix2Setup.exe";
#else
    static readonly bool IS_SECOND = false;
    const string APP_NAME = "Discord Phoenix";
    const string SETUP_TITLE = "Discord Phoenix";
    const string UNINSTALL_KEY = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\DiscordPhoenix";
    const string RUN_VALUE = "DiscordPhoenix";
    const string LAUNCHER_URL = BASE_URL + "/DiscordPhoenixSetup.exe";
#endif

    // Exact ASAPs logo vector paths (viewBox 0 0 512 338)
    const string ASAPS_P1 = "M 201.2 30.4 L 188.2 22.4 L 186.2 21.9 L 181.2 19.2 L 171.0 15.1 L 165.5 13.9 L 164.2 13.1 L 161.0 12.3 L 157.2 12.0 L 154.5 11.0 L 151.5 11.0 L 148.8 10.0 L 142.5 10.0 L 140.8 9.3 L 127.2 9.3 L 125.0 10.0 L 117.0 10.3 L 115.5 11.0 L 111.5 11.3 L 110.2 11.9 L 107.0 12.0 L 105.2 12.9 L 103.0 13.1 L 101.5 13.9 L 95.8 15.3 L 87.5 18.9 L 83.5 20.1 L 73.5 25.1 L 59.2 34.4 L 56.8 36.7 L 54.2 38.3 L 43.1 49.3 L 36.3 57.2 L 28.4 68.2 L 26.9 71.5 L 24.2 75.5 L 19.1 85.8 L 17.1 91.0 L 15.9 95.5 L 15.1 96.8 L 14.9 98.5 L 14.3 99.8 L 14.0 102.2 L 13.1 104.0 L 13.0 106.2 L 12.3 107.8 L 12.0 111.2 L 11.0 114.5 L 11.0 118.2 L 10.0 121.0 L 10.0 128.0 L 9.3 130.2 L 9.3 144.5 L 10.0 146.5 L 10.0 151.8 L 11.0 154.5 L 11.0 157.5 L 12.0 160.5 L 12.0 162.8 L 13.0 165.5 L 13.1 167.5 L 16.2 177.8 L 17.9 181.2 L 18.1 183.0 L 19.9 186.2 L 20.2 188.0 L 25.2 198.0 L 30.3 206.5 L 34.5 212.5 L 39.8 218.8 L 45.2 224.2 L 52.5 229.4 L 56.5 231.4 L 65.2 233.7 L 77.0 233.7 L 78.5 232.8 L 80.0 232.7 L 81.5 231.8 L 83.0 231.6 L 87.0 229.5 L 93.0 224.7 L 94.0 223.0 L 98.4 218.2 L 103.6 208.0 L 104.9 204.2 L 107.5 199.2 L 108.9 195.2 L 110.6 192.2 L 112.9 186.2 L 116.6 178.8 L 116.9 177.2 L 120.5 170.0 L 123.9 161.2 L 125.6 158.0 L 125.9 156.2 L 130.5 147.0 L 130.9 145.2 L 132.7 141.8 L 132.9 140.2 L 136.5 133.2 L 136.9 131.2 L 141.6 121.8 L 144.9 113.2 L 147.1 108.8 L 148.3 107.6 L 149.9 109.3 L 151.1 113.2 L 152.9 116.2 L 153.3 118.0 L 160.9 134.2 L 162.1 138.0 L 164.9 143.2 L 165.2 145.0 L 172.9 161.2 L 173.1 163.0 L 181.9 181.2 L 182.3 183.0 L 185.1 189.2 L 187.3 192.6 L 187.9 192.2 L 197.4 178.5 L 200.4 173.5 L 203.6 167.2 L 203.7 164.8 L 201.9 161.5 L 201.5 159.8 L 198.6 153.5 L 195.9 148.5 L 195.5 146.8 L 191.9 139.5 L 189.5 133.5 L 186.9 128.5 L 185.6 124.5 L 182.9 119.5 L 182.6 118.0 L 178.9 110.5 L 177.6 106.5 L 174.9 101.5 L 174.6 100.0 L 170.9 92.5 L 166.5 81.5 L 164.7 78.5 L 160.5 74.1 L 158.2 72.4 L 154.2 70.4 L 150.0 69.4 L 146.8 69.5 L 143.0 70.0 L 139.8 71.3 L 135.2 74.3 L 132.3 77.2 L 130.1 80.5 L 124.2 93.8 L 123.9 95.5 L 122.1 98.5 L 120.9 102.5 L 114.1 116.8 L 113.9 118.5 L 111.2 123.5 L 109.9 127.5 L 107.2 132.8 L 106.9 134.5 L 104.1 139.8 L 103.9 141.5 L 102.1 144.5 L 99.9 150.5 L 94.1 162.8 L 92.9 166.5 L 86.1 180.8 L 85.9 182.5 L 83.2 187.5 L 81.9 191.5 L 76.0 203.2 L 73.5 205.9 L 71.2 206.2 L 66.2 205.9 L 64.0 204.7 L 60.5 201.5 L 58.0 198.8 L 52.9 191.5 L 49.9 186.5 L 44.9 176.5 L 44.5 174.8 L 42.9 171.5 L 41.6 166.8 L 40.8 165.2 L 39.7 159.5 L 38.8 157.2 L 38.7 154.8 L 37.8 152.5 L 37.5 146.0 L 36.8 144.0 L 36.8 127.5 L 37.5 125.8 L 37.8 119.2 L 38.5 117.8 L 39.8 110.2 L 40.8 106.5 L 41.6 105.0 L 41.8 103.5 L 42.6 102.0 L 42.8 100.5 L 44.6 96.8 L 44.9 95.2 L 49.6 87.2 L 50.9 84.3 L 54.4 79.5 L 55.1 78.0 L 58.0 74.0 L 62.5 69.2 L 74.0 58.0 L 87.2 48.9 L 100.2 42.9 L 109.2 39.9 L 111.8 39.7 L 113.5 38.8 L 117.0 38.5 L 118.5 37.8 L 124.8 37.5 L 126.8 36.8 L 139.2 36.8 L 141.2 37.5 L 148.2 37.8 L 150.8 38.7 L 153.2 38.8 L 155.0 39.7 L 157.5 39.9 L 161.8 41.6 L 166.5 42.9 L 180.8 50.0 L 190.5 56.9 L 196.2 62.2 L 198.0 63.3 L 202.7 68.0 L 213.7 83.0 L 220.9 96.2 L 221.3 98.0 L 223.9 103.2 L 224.1 105.0 L 224.9 106.2 L 227.1 113.2 L 227.5 113.6 L 228.6 112.2 L 231.6 105.8 L 231.9 104.3 L 233.4 102.2 L 233.9 100.2 L 238.5 91.0 L 238.9 89.2 L 240.6 86.2 L 243.1 80.8 L 243.1 80.0 L 240.6 74.8 L 238.9 72.5 L 236.2 67.2 L 232.5 61.5 L 225.5 52.2 L 217.8 43.8 L 216.0 42.7 L 210.5 37.3 Z";
    const string ASAPS_P2 = "M 478.4 60.2 L 472.7 53.3 L 469.0 49.7 L 468.2 48.0 L 460.8 40.5 L 458.0 38.7 L 452.5 33.5 L 449.3 31.9 L 446.5 29.5 L 441.2 26.1 L 430.2 20.2 L 428.2 19.9 L 423.2 17.4 L 418.2 15.9 L 417.0 15.1 L 411.5 13.9 L 410.2 13.1 L 408.5 12.9 L 407.2 12.3 L 402.5 12.0 L 400.5 11.0 L 397.5 10.9 L 395.8 10.0 L 389.8 10.0 L 387.5 9.3 L 371.0 9.3 L 369.2 10.0 L 363.5 10.0 L 361.5 11.0 L 358.2 11.0 L 356.2 12.0 L 351.8 12.3 L 350.5 12.9 L 348.8 13.1 L 347.2 13.9 L 341.8 15.1 L 333.5 18.1 L 330.5 19.9 L 328.8 20.1 L 318.5 25.4 L 313.5 28.9 L 312.2 29.3 L 300.0 38.5 L 291.7 46.7 L 290.4 47.5 L 283.5 55.2 L 275.4 66.5 L 271.9 73.5 L 269.1 77.5 L 260.1 95.5 L 258.9 99.5 L 255.1 106.5 L 252.3 112.8 L 251.9 114.5 L 248.1 121.8 L 247.9 123.5 L 245.1 128.5 L 243.9 132.5 L 240.1 139.5 L 237.3 145.8 L 236.9 147.5 L 234.2 152.5 L 233.9 154.5 L 230.1 161.5 L 227.9 167.5 L 226.7 169.0 L 222.9 177.5 L 219.1 183.5 L 217.9 186.5 L 216.2 188.5 L 214.9 191.5 L 206.7 203.7 L 204.3 206.2 L 202.7 208.7 L 191.7 219.7 L 189.2 221.3 L 179.7 229.7 L 173.2 234.3 L 170.8 236.7 L 158.2 246.3 L 155.8 248.7 L 145.2 256.5 L 135.7 264.7 L 134.3 265.3 L 128.3 270.1 L 125.7 272.7 L 124.2 273.3 L 121.8 275.7 L 119.2 277.3 L 115.7 280.7 L 107.0 287.1 L 106.0 286.9 L 105.6 286.0 L 105.6 245.6 L 105.0 245.6 L 98.5 249.9 L 93.3 252.1 L 92.5 252.9 L 87.8 254.1 L 86.2 254.9 L 79.3 256.3 L 79.0 257.5 L 79.0 317.2 L 81.3 322.5 L 85.3 326.5 L 89.0 328.5 L 95.8 328.7 L 99.8 327.6 L 101.2 326.8 L 107.0 322.0 L 108.4 321.4 L 117.0 314.0 L 118.5 313.4 L 132.0 302.1 L 133.5 301.4 L 137.5 298.2 L 142.0 294.0 L 143.5 293.4 L 156.0 283.0 L 157.8 282.2 L 166.0 275.0 L 172.5 270.5 L 175.0 268.0 L 182.5 262.5 L 190.0 256.0 L 196.5 251.5 L 206.0 243.0 L 208.5 241.5 L 218.0 232.0 L 219.9 229.3 L 227.7 220.2 L 230.4 216.5 L 231.0 215.0 L 235.4 209.5 L 238.9 203.2 L 240.6 201.2 L 242.9 196.2 L 244.5 194.0 L 258.6 165.2 L 259.9 161.2 L 262.6 156.2 L 264.9 150.2 L 266.4 148.2 L 266.9 146.2 L 269.5 141.2 L 270.9 137.2 L 273.5 132.2 L 274.9 128.2 L 277.6 123.2 L 280.5 117.0 L 280.9 115.2 L 284.6 108.0 L 284.9 106.2 L 292.9 90.2 L 296.4 85.2 L 297.9 82.3 L 302.4 76.5 L 303.0 75.0 L 308.0 69.8 L 309.0 68.0 L 314.0 63.0 L 315.8 62.0 L 322.0 56.0 L 323.5 55.4 L 331.2 49.9 L 338.2 45.9 L 342.2 44.6 L 345.2 42.9 L 347.8 42.5 L 351.5 40.8 L 357.2 39.7 L 359.2 38.8 L 361.8 38.6 L 363.5 37.8 L 372.8 37.5 L 375.2 36.8 L 385.0 36.8 L 387.0 37.5 L 395.0 37.8 L 397.0 38.7 L 399.5 38.8 L 401.5 39.7 L 407.2 40.8 L 411.8 42.7 L 413.5 42.9 L 427.5 49.9 L 433.5 53.9 L 438.8 58.0 L 450.5 69.8 L 457.7 79.0 L 465.9 93.2 L 469.0 101.2 L 471.1 108.8 L 471.9 110.0 L 471.7 111.5 L 472.1 114.0 L 472.9 115.5 L 473.0 118.5 L 474.0 120.5 L 474.3 129.5 L 475.0 131.5 L 475.0 141.0 L 474.3 143.0 L 473.9 153.2 L 473.1 154.8 L 472.9 157.2 L 472.3 158.5 L 470.9 165.2 L 470.1 166.8 L 468.9 172.2 L 467.1 175.5 L 466.9 177.5 L 462.9 185.5 L 459.4 190.5 L 457.9 193.5 L 456.3 195.3 L 455.7 196.7 L 451.5 201.2 L 450.5 203.0 L 441.7 211.7 L 432.5 218.9 L 426.5 222.1 L 424.5 223.9 L 422.2 224.6 L 418.5 226.9 L 416.5 227.1 L 413.5 228.9 L 408.8 230.3 L 405.2 231.9 L 401.8 232.3 L 400.5 232.9 L 398.8 233.1 L 397.2 233.9 L 395.0 234.0 L 392.2 235.0 L 386.5 235.2 L 366.5 235.0 L 364.8 234.3 L 360.5 233.9 L 359.2 233.1 L 356.0 232.3 L 352.5 231.9 L 349.0 230.3 L 344.2 228.9 L 332.2 222.9 L 323.0 216.7 L 319.0 213.7 L 307.0 201.7 L 297.1 187.8 L 292.0 177.8 L 289.6 171.5 L 287.9 168.5 L 286.7 163.8 L 285.8 162.2 L 285.5 159.4 L 284.2 160.8 L 283.9 162.5 L 281.1 167.5 L 278.3 173.8 L 277.9 175.5 L 273.1 184.5 L 269.1 194.2 L 274.3 204.2 L 282.0 215.2 L 284.7 218.0 L 286.5 220.8 L 300.2 234.2 L 311.2 242.4 L 321.5 248.6 L 333.5 254.4 L 338.5 255.9 L 341.8 257.4 L 345.2 257.8 L 349.8 259.7 L 358.2 260.8 L 360.2 261.7 L 364.0 261.8 L 365.8 262.5 L 388.2 262.7 L 393.8 262.5 L 395.5 261.8 L 399.0 261.7 L 400.5 260.8 L 408.5 259.7 L 423.8 254.6 L 438.2 247.6 L 445.5 243.2 L 452.4 238.4 L 459.2 232.7 L 469.7 222.5 L 472.0 219.0 L 475.7 215.2 L 483.4 204.5 L 491.4 189.2 L 491.9 187.2 L 494.7 181.0 L 494.9 179.2 L 496.6 175.8 L 497.9 170.2 L 498.7 168.5 L 498.8 166.5 L 499.5 165.2 L 499.8 160.5 L 500.6 159.0 L 500.8 155.2 L 501.7 153.2 L 501.8 148.8 L 502.5 146.5 L 502.5 128.0 L 501.8 126.2 L 501.7 120.0 L 500.8 118.2 L 500.7 114.2 L 499.8 112.2 L 499.4 107.5 L 498.8 106.2 L 498.6 104.5 L 497.8 103.2 L 497.7 101.2 L 496.9 99.5 L 496.7 97.8 L 495.8 96.2 L 494.6 91.8 L 493.8 90.2 L 493.7 88.8 L 486.4 73.5 Z";
    const string ASAPS_P3 = "M 350.0 88.0 L 348.0 88.7 L 344.1 92.5 L 343.3 96.0 L 343.3 175.2 L 344.1 179.2 L 347.3 182.7 L 350.5 184.4 L 354.0 184.4 L 358.2 182.4 L 363.2 178.9 L 368.5 176.2 L 386.2 164.9 L 394.2 160.4 L 399.2 156.9 L 402.5 155.2 L 407.2 151.9 L 421.5 143.4 L 423.6 141.2 L 424.7 139.0 L 425.4 135.8 L 424.8 134.2 L 424.6 132.0 L 423.8 130.5 L 419.2 126.4 L 406.2 118.9 L 404.2 117.1 L 396.2 112.9 L 391.5 109.4 L 388.2 107.9 L 378.2 101.9 L 373.2 98.4 L 368.2 95.9 L 360.2 90.4 L 358.3 89.9 L 356.0 88.3 Z";
    const string ASAPS_SP1 = "M 226.9 114.5 C 227.1 109.7, 227.4 104.5, 227.6 100.1 C 227.8 95.7, 228.4 92.0, 228.0 88.1 C 227.6 84.2, 226.8 80.2, 225.3 76.6 C 223.7 73.1, 221.0 69.9, 218.7 66.7 C 216.3 63.5, 214.0 60.2, 211.3 57.3 C 208.7 54.4, 205.6 51.7, 202.6 49.1 C 199.6 46.5, 196.6 43.9, 193.3 41.7 C 190.0 39.4, 186.5 37.4, 183.0 35.5 C 179.5 33.7, 175.9 31.9, 172.3 30.4 C 168.6 28.9, 164.8 27.7, 160.9 26.7 C 157.1 25.7, 153.2 24.8, 149.2 24.2 C 145.3 23.6, 141.3 23.2, 137.3 23.0 C 133.4 22.9, 129.4 23.0, 125.4 23.3 C 121.4 23.5, 117.4 23.9, 113.5 24.7 C 109.6 25.4, 105.7 26.3, 101.9 27.5 C 98.1 28.7, 94.4 30.2, 90.8 31.7 C 87.1 33.3, 83.4 35.0, 80.0 36.9 C 76.5 38.8, 73.1 41.0, 69.9 43.3 C 66.7 45.6, 63.6 48.2, 60.6 50.9 C 57.7 53.5, 54.9 56.4, 52.2 59.3 C 49.5 62.2, 46.8 65.2, 44.5 68.4 C 42.1 71.6, 40.0 75.0, 38.0 78.5 C 36.0 81.9, 34.2 85.5, 32.5 89.1 C 30.9 92.7, 29.4 96.4, 28.1 100.2 C 26.9 104.0, 26.0 107.9, 25.3 111.8 C 24.5 115.7, 24.0 119.7, 23.6 123.6 C 23.2 127.6, 23.0 131.6, 23.0 135.5 C 23.0 139.5, 23.2 143.5, 23.6 147.5 C 24.0 151.4, 24.5 155.4, 25.3 159.3 C 26.0 163.2, 27.0 167.1, 28.2 170.9 C 29.5 174.7, 31.0 178.4, 32.6 182.0 C 34.1 185.7, 35.8 189.3, 37.8 192.8 C 39.7 196.2, 41.9 199.6, 44.3 202.8 C 46.7 206.0, 49.1 209.4, 52.2 211.7 C 55.3 214.1, 59.1 215.9, 62.8 216.8 C 66.6 217.7, 71.0 218.0, 74.7 217.1 C 78.4 216.3, 82.4 214.4, 85.1 211.8 C 87.8 209.2, 89.2 205.0, 91.0 201.5 C 92.8 197.9, 94.3 194.2, 96.0 190.6 C 97.6 186.9, 99.2 183.3, 100.8 179.7 C 102.5 176.0, 104.1 172.4, 105.7 168.7 C 107.3 165.1, 108.9 161.5, 110.5 157.8 C 112.1 154.1, 113.5 150.4, 115.1 146.8 C 116.7 143.1, 118.4 139.5, 120.0 135.9 C 121.7 132.2, 121.8 132.4, 125.0 125.0 C 128.2 117.6, 134.5 102.7, 139.2 91.5 L 148.0 86.0 L 161.3 91.5 L 195.2 195.0";
    const string ASAPS_SP2 = "M 92.2 250.0 L 93.5 311.5 L 115.0 297.5 C 119.3 294.4, 123.7 291.4, 128.0 288.0 C 132.3 284.6, 136.3 280.8, 140.6 277.2 C 144.8 273.7, 149.2 270.4, 153.6 267.0 C 157.9 263.5, 162.2 260.1, 166.6 256.7 C 170.9 253.2, 175.2 249.7, 179.5 246.3 C 183.8 242.9, 188.3 239.5, 192.5 236.0 C 196.7 232.5, 201.0 228.9, 204.9 225.0 C 208.8 221.1, 212.4 216.9, 215.8 212.5 C 219.2 208.2, 222.2 203.5, 225.1 198.8 C 228.1 194.2, 230.8 189.3, 233.4 184.5 C 236.0 179.6, 238.5 174.7, 240.9 169.7 C 243.3 164.7, 245.4 159.6, 247.7 154.6 C 250.0 149.6, 252.4 144.6, 254.7 139.5 C 257.0 134.5, 259.2 129.4, 261.5 124.4 C 263.8 119.4, 266.2 114.4, 268.4 109.4 C 270.7 104.3, 272.8 99.2, 275.2 94.2 C 277.6 89.3, 280.1 84.3, 282.9 79.5 C 285.7 74.8, 288.8 70.1, 292.2 65.8 C 295.6 61.5, 299.3 57.4, 303.3 53.6 C 307.3 49.8, 311.6 46.2, 316.0 43.0 C 320.5 39.8, 325.3 36.9, 330.2 34.4 C 335.1 31.9, 340.3 29.8, 345.5 28.1 C 350.8 26.5, 356.3 25.3, 361.7 24.5 C 367.2 23.6, 372.7 23.1, 378.2 23.0 C 383.7 23.0, 389.3 23.4, 394.7 24.2 C 400.2 25.0, 405.7 26.1, 410.9 27.7 C 416.2 29.2, 421.4 31.3, 426.3 33.7 C 431.3 36.1, 436.2 38.9, 440.7 42.0 C 445.1 45.2, 449.3 48.9, 453.3 52.8 C 457.2 56.6, 460.9 60.8, 464.2 65.2 C 467.6 69.6, 470.6 74.3, 473.2 79.1 C 475.9 83.9, 478.2 89.0, 480.1 94.1 C 482.1 99.3, 483.6 104.7, 484.8 110.0 C 485.9 115.4, 486.6 120.9, 487.1 126.4 C 487.5 131.9, 487.6 137.4, 487.3 142.9 C 487.0 148.4, 486.4 154.0, 485.3 159.4 C 484.2 164.8, 482.7 170.1, 480.9 175.3 C 479.1 180.5, 477.2 185.7, 474.6 190.6 C 472.1 195.5, 469.0 200.2, 465.7 204.6 C 462.4 209.0, 458.7 213.2, 454.8 217.1 C 450.9 221.0, 446.7 224.6, 442.2 227.8 C 437.7 231.0, 433.0 234.0, 428.1 236.5 C 423.2 239.0, 418.0 241.0, 412.7 242.7 C 407.5 244.4, 402.1 245.7, 396.7 246.6 C 391.2 247.5, 385.7 247.9, 380.2 248.0 C 374.6 248.0, 369.1 247.5, 363.6 246.8 C 358.2 246.1, 352.7 245.2, 347.4 243.8 C 342.1 242.3, 336.8 240.3, 331.9 237.9 C 326.9 235.5, 322.2 232.5, 317.7 229.4 C 313.1 226.3, 308.7 222.9, 304.7 219.1 C 300.6 215.4, 296.8 211.3, 293.4 207.0 C 290.1 202.6, 286.2 198.1, 284.6 193.0 C 283.0 187.9, 283.9 182.4, 284.0 176.5 C 284.1 170.6, 284.7 163.8, 285.0 157.5";
    const string ASAPS_SP3 = "M 353.0 173.5 L 353.0 97.5 L 413.0 135.5 L 353.0 173.5";

    static string InstallDir {
        get {
            string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            return Path.Combine(local, IS_SECOND ? "DiscordPhoenixApp2" : "DiscordPhoenixApp");
        }
    }

    static string DataDirLocal {
        get {
            string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            return Path.Combine(local, "DiscordPhoenixApp2_Data", "Local");
        }
    }

    static string DataDirRoaming {
        get {
            string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            return Path.Combine(local, "DiscordPhoenixApp2_Data", "Roaming");
        }
    }

    static string ExePath {
        get { return Path.Combine(InstallDir, IS_SECOND ? "DiscordDevelopment2.exe" : "DiscordDevelopment.exe"); }
    }

    static string VersionFile {
        get { return Path.Combine(InstallDir, "phoenix_version.txt"); }
    }

    static string IntegrityFile {
        get { return Path.Combine(InstallDir, "integrity.sha256"); }
    }

    static string PackageShaFile {
        get { return Path.Combine(InstallDir, "package.sha256"); }
    }

    // Known memory editors, DLL injectors, debuggers, and FiveM executors / cheats / spoofers
    static readonly string[] BLOCKED_PROCESSES = new[] {
        // Memory editors, injectors, debuggers
        "cheatengine", "cheatengine-x86_64", "cheatengine-i386", "cheatengine-x86_64-sse4-avx2",
        "x64dbg", "x32dbg", "ollydbg", "extremeinjector", "ghinjector", "xenos", "xenos64",
        "processhacker", "systeminformer", "kdmapper", "artmoney", "wemod", "scylla",
        "scylla_x64", "scylla_x86", "dnspy", "ilspy", "ida", "ida64", "frida-server",
        "faceinjector", "modmap",
        // FiveM Lua executors, menus, and spoofers
        "eulen", "eulen_loader", "redengine", "redengine_loader", "skript", "skript_loader",
        "susano", "susano_loader", "macho", "machocheats", "tzx", "tzproject", "hx_loader",
        "lumia", "desudo", "hammafia", "keyser", "phaze", "brutan", "kekhack",
        "fivem_spoofer", "hwidspoofer", "hwidswoofer"
    };

    // Never match window titles on browsers, chat apps, or streaming tools (e.g. YouTube tabs about cheats)
    static readonly HashSet<string> TITLE_CHECK_EXEMPT = new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
        "chrome", "msedge", "firefox", "brave", "opera", "vivaldi", "arc",
        "discord", "discordptb", "discordcanary", "discorddevelopment", "discorddevelopment2",
        "explorer", "code", "notepad", "notepad++", "obs64", "obs32", "prismlivestudio", "tiktok live studio"
    };

    static readonly string[] BLOCKED_TITLE_KEYWORDS = new[] {
        "cheat engine", "redengine", "eulen loader", "skript.gg", "susano loader", "macho loader",
        "lua executor", "dll injector", "hwid spoofer"
    };

    static readonly string[] FIVEM_SUSPICIOUS_FILES = new[] {
        "eulen", "redengine", "skript", "susano", "macho", "tzx", "desudo",
        "executor", "aimbot", "wallhack", "bypass", "injector",
        "dinput8.dll"
    };

    static readonly string[] CHEAT_BINARY_MARKERS = new[] {
        "redengine", "eulen_loader", "eulencheats", "skript.gg", "susano_loader",
        "machocheats", "tzproject", "citizen-scripting-lua", "triggerserverevent",
        "setentityinvincible", "silentaim", "magicbullet"
    };

    static readonly string[] ADDON_INJECT_MARKERS = new[] {
        "createremotethread", "ntwritevirtualmemory", "virtualallocex"
    };

    static readonly HashSet<string> NON_EXEC_DISGUISE_EXTS = new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
        ".png", ".jpg", ".jpeg", ".gif", ".bmp", ".webp", ".ico", ".dds", ".tga",
        ".mp4", ".mp3", ".txt", ".ini", ".cfg", ".json", ".fx", ".fxh", ".log"
    };

    static readonly HashSet<string> SHADER_FORBIDDEN_EXTS = new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
        ".dll", ".exe", ".asi", ".lua", ".addon", ".addon64", ".addon32",
        ".sys", ".bat", ".cmd", ".ps1", ".vbs", ".scr"
    };

    static readonly Regex DOUBLE_EXT_REGEX = new Regex(
        @"\.(png|jpg|jpeg|gif|bmp|webp|ico|dds|tga|txt|ini|cfg|fx|fxh|mp4|pdf)\.(exe|dll|asi|scr|bat|cmd|ps1|vbs|addon|addon64|addon32)$",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    [STAThread]
    static void Main(string[] args) {
        ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072 | SecurityProtocolType.Tls12;
        ServicePointManager.DefaultConnectionLimit = 32;
        ServicePointManager.Expect100Continue = false;
        ServicePointManager.UseNagleAlgorithm = false;
        WebRequest.DefaultWebProxy = null;
        if (args.Length >= 2 && string.Equals(args[0], "--screenshot", StringComparison.OrdinalIgnoreCase)) {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            using (var f = new InstallerForm(false, null, true)) {
                f.SavePreviewPng(args[1]);
            }
            return;
        }
        if (args.Length >= 2 && string.Equals(args[0], "--screenshot-alert", StringComparison.OrdinalIgnoreCase)) {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            using (var f = new ShieldAlertForm("ตรวจพบไฟล์ต้องสงสัยใน FiveM",
                new List<string> { @"C:\Users\ASAPs\AppData\Local\FiveM\FiveM.app\plugins\eulen_loader.dll" },
                "ลบไฟล์นี้", "ปิด", true)) {
                f.SavePreviewPng(args[1]);
            }
            return;
        }
        if (args.Length >= 1 && string.Equals(args[0], "--preview-alert", StringComparison.OrdinalIgnoreCase)) {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new ShieldAlertForm("ตรวจพบไฟล์ต้องสงสัยใน FiveM",
                new List<string> { @"C:\Users\ASAPs\AppData\Local\FiveM\FiveM.app\plugins\eulen_loader.dll" },
                "ลบไฟล์นี้", "ปิด", false));
            return;
        }
        if (args.Length >= 1 && string.Equals(args[0], "--preview", StringComparison.OrdinalIgnoreCase)) {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new InstallerForm(false, null, false, true));
            return;
        }
        if (args.Length >= 1 && string.Equals(args[0], "--test-shield", StringComparison.OrdinalIgnoreCase)) {
            string customDir = args.Length >= 2 ? args[1] : null;
            var procs = FindSuspiciousProcesses();
            var files = string.IsNullOrEmpty(customDir) ? FindSuspiciousFiveMFiles() : FindSuspiciousFiveMFilesIn(customDir);
            string outPath = args.Length >= 3 ? args[2] : Path.Combine(Path.GetTempPath(), "asaps_shield_test.txt");
            var lines = new List<string>();
            lines.Add("PROCS=" + procs.Count);
            foreach (var p in procs) lines.Add("PROC:" + p);
            lines.Add("FILES=" + files.Count);
            foreach (var f in files) lines.Add("FILE:" + f);
            File.WriteAllLines(outPath, lines.ToArray(), Encoding.UTF8);
            return;
        }
#if SHIELD_AGENT
        RunFiveMGuard();
        return;
#else
        if (args.Length >= 1 && string.Equals(args[0], "--uninstall", StringComparison.OrdinalIgnoreCase)) {
            RunUninstall();
            return;
        }
        if (args.Length >= 1 && string.Equals(args[0], "--finish-self-update", StringComparison.OrdinalIgnoreCase)) {
            FinishSelfUpdate();
            return;
        }
        if (args.Length >= 1 && string.Equals(args[0], "--fivem-guard", StringComparison.OrdinalIgnoreCase)) {
            RunFiveMGuard();
            return;
        }
        bool isLaunchMode = args.Length > 0 && string.Equals(args[0], "--launch", StringComparison.OrdinalIgnoreCase);
        SendAnonymousHeartbeatAsync();

        if (isLaunchMode && File.Exists(ExePath)) {
            if (TryFocusExistingInstance()) {
                EnsureFiveMGuardRunning();
                return;
            }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new InstallerForm(false, null, false, false, true));
            return;
        }

        // Also block fresh install if a cheat/injector is actively running
        List<string> installBadProcs = FindSuspiciousProcesses();
        if (installBadProcs.Count > 0) {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            using (var dlg = new ShieldAlertForm("ตรวจพบโปรแกรมช่วยเล่น / Executor", installBadProcs, "ปิดโปรแกรม", "ปิด")) {
                if (dlg.ShowDialog() == DialogResult.Yes) {
                    KillProcessesByName(installBadProcs);
                    Thread.Sleep(500);
                    if (FindSuspiciousProcesses().Count > 0) return;
                } else {
                    return;
                }
            }
        }

        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new InstallerForm(false, null));
#endif
    }

    static void SendAnonymousHeartbeatAsync() {
        var t = new Thread(() => {
            try {
                string rawGuid = "";
                try {
                    using (var key = RegistryKey.OpenBaseKey(RegistryHive.LocalMachine, RegistryView.Registry64)
                        .OpenSubKey(@"SOFTWARE\Microsoft\Cryptography")) {
                        if (key != null) rawGuid = Convert.ToString(key.GetValue("MachineGuid")) ?? "";
                    }
                } catch { }
                if (string.IsNullOrEmpty(rawGuid)) {
                    rawGuid = Environment.MachineName + "|" + Environment.ProcessorCount;
                }
                string deviceId;
                using (var sha = SHA256.Create()) {
                    byte[] h = sha.ComputeHash(Encoding.UTF8.GetBytes("ASAPs-Launcher-v1|" + rawGuid));
                    var sb = new StringBuilder(32);
                    for (int i = 0; i < 16; i++) sb.Append(h[i].ToString("x2"));
                    deviceId = sb.ToString();
                }
                string appTag = IS_SECOND ? "phoenix2" : "phoenix1";
                string json = "{\"id\":\"" + deviceId + "\",\"app\":\"" + appTag + "\",\"version\":\"" + LAUNCHER_VERSION + "\"}";
                byte[] data = Encoding.UTF8.GetBytes(json);
                var req = (HttpWebRequest)WebRequest.Create(STATS_PING_URL);
                req.Method = "POST";
                req.ContentType = "application/json";
                req.UserAgent = "ASAPs-Launcher/" + LAUNCHER_VERSION;
                req.Timeout = 4000;
                req.ReadWriteTimeout = 4000;
                req.ContentLength = data.Length;
                using (var s = req.GetRequestStream()) { s.Write(data, 0, data.Length); }
                using (var resp = (HttpWebResponse)req.GetResponse()) { }
            } catch { }
        });
        t.IsBackground = true;
        t.Start();
    }

    static void CleanupTempLauncher() {
        try {
            string tmp = Path.Combine(InstallDir, "Launcher.new.exe");
            if (File.Exists(tmp)) File.Delete(tmp);
        } catch { }
    }

    static bool TryDownloadAndSwapLauncher() {
        try {
            string tmp = Path.Combine(InstallDir, "Launcher.new.exe");
            var req = (HttpWebRequest)WebRequest.Create(LAUNCHER_URL);
            req.UserAgent = "DiscordPhoenixUpdater/5.1";
            req.Timeout = 10000;
            req.ReadWriteTimeout = 15000;
            req.AllowAutoRedirect = true;
            using (var resp = (HttpWebResponse)req.GetResponse())
            using (var stream = resp.GetResponseStream())
            using (var fs = new FileStream(tmp, FileMode.Create, FileAccess.Write, FileShare.None)) {
                stream.CopyTo(fs);
            }
            if (new FileInfo(tmp).Length > 50000) {
                Process.Start(new ProcessStartInfo {
                    FileName = tmp,
                    Arguments = "--finish-self-update",
                    WorkingDirectory = InstallDir,
                    UseShellExecute = false
                });
                return true;
            }
        } catch { }
        return false;
    }

    static void FinishSelfUpdate() {
        string installDir = InstallDir;
        string launcherPath = Path.Combine(installDir, "Launcher.exe");
        string selfPath = Application.ExecutablePath;
        bool copied = false;
        for (int i = 0; i < 15; i++) {
            try {
                File.Copy(selfPath, launcherPath, true);
                copied = true;
                break;
            } catch {
                Thread.Sleep(250);
            }
        }
        if (!copied) {
            MessageBox.Show(
                "ไม่สามารถอัปเดต Launcher.exe ได้ (ไฟล์กำลังถูกใช้งานอยู่)\nกรุณาปิดโปรแกรมแล้วลองใหม่อีกครั้ง",
                SETUP_TITLE,
                MessageBoxButtons.OK,
                MessageBoxIcon.Error
            );
            return;
        }
        try {
            string ver = File.Exists(VersionFile) ? File.ReadAllText(VersionFile).Trim() : "latest";
            string icoPath = Path.Combine(installDir, "app.ico");
            RegisterUninstallEntry(installDir, launcherPath, icoPath, ver);
            RegisterStartupEntry(launcherPath);
            bool patched = false;
            if (IS_SECOND && File.Exists(ExePath)) {
                patched = InstallerForm.PatchTrayGuidDynamic(ExePath);
            }
            if (patched || !File.Exists(IntegrityFile)) {
                WriteInstallIntegrityManifest(installDir);
            }
            EnsureShieldBinary(true);
        } catch { }
        try {
            Process.Start(new ProcessStartInfo {
                FileName = launcherPath,
                Arguments = "--launch",
                WorkingDirectory = installDir,
                UseShellExecute = false
            });
        } catch { }
    }

    static bool IsNewerVersion(string remote, string local) {
        if (string.IsNullOrEmpty(remote) || string.IsNullOrEmpty(local)) return false;
        string rn = remote.Trim().TrimStart('v', 'V');
        string ln = local.Trim().TrimStart('v', 'V');
        if (rn.IndexOf('.') < 0) rn += ".0";
        if (ln.IndexOf('.') < 0) ln += ".0";
        Version rv, lv;
        if (Version.TryParse(rn, out rv) && Version.TryParse(ln, out lv)) {
            return rv > lv;
        }
        return false;
    }

    static void KillProcessesByName(List<string> names) {
        foreach (var name in names) {
            Process[] procs = null;
            try {
                procs = Process.GetProcessesByName(name);
                for (int i = 0; i < procs.Length; i++) {
                    try { procs[i].Kill(); } catch { }
                }
            } catch { }
            finally {
                if (procs != null) {
                    for (int i = 0; i < procs.Length; i++) { try { procs[i].Dispose(); } catch { } }
                }
            }
        }
    }

    static void DeleteFilesSafe(List<string> paths) {
        foreach (var path in paths) {
            try {
                if (File.Exists(path)) File.Delete(path);
            } catch { }
        }
    }

    static List<string> FindSuspiciousProcesses() {
        var hits = new List<string>();
        string fivemPlugins = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "FiveM", "FiveM.app", "plugins");
        string fivemMods = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "FiveM", "FiveM.app", "mods");
        Process[] procs = null;
        try {
            procs = Process.GetProcesses();
            for (int i = 0; i < procs.Length; i++) {
                var p = procs[i];
                try {
                    string name = (p.ProcessName ?? "").ToLowerInvariant();
                    string title = "";
                    try { title = (p.MainWindowTitle ?? "").ToLowerInvariant(); } catch { }
                    bool matched = false;
                    foreach (var bad in BLOCKED_PROCESSES) {
                        if (name == bad || name.StartsWith(bad + "-") || name.StartsWith(bad + "_")) {
                            matched = true;
                            break;
                        }
                    }
                    if (!matched && !string.IsNullOrEmpty(title) && !TITLE_CHECK_EXEMPT.Contains(name)) {
                        foreach (var kw in BLOCKED_TITLE_KEYWORDS) {
                            if (title.Contains(kw)) {
                                matched = true;
                                break;
                            }
                        }
                    }
                    if (!matched) {
                        try {
                            string exeFile = p.MainModule != null ? p.MainModule.FileName : null;
                            if (!string.IsNullOrEmpty(exeFile)) {
                                string fname = Path.GetFileName(exeFile);
                                if (DOUBLE_EXT_REGEX.IsMatch(fname) ||
                                    exeFile.StartsWith(fivemPlugins + "\\", StringComparison.OrdinalIgnoreCase) ||
                                    exeFile.StartsWith(fivemMods + "\\", StringComparison.OrdinalIgnoreCase)) {
                                    matched = true;
                                }
                            }
                        } catch { }
                    }
                    if (matched && !hits.Contains(p.ProcessName)) {
                        hits.Add(p.ProcessName);
                    }
                } catch { }
            }
        } catch { }
        finally {
            if (procs != null) {
                for (int i = 0; i < procs.Length; i++) { try { procs[i].Dispose(); } catch { } }
            }
        }
        return hits;
    }

    static bool HasValidPeHeader(byte[] buf, int offset, int length) {
        if (buf == null || length - offset < 0x44) return false;
        if (buf[offset] != 0x4D || buf[offset + 1] != 0x5A) return false; // "MZ"
        int peOff = BitConverter.ToInt32(buf, offset + 0x3C);
        if (peOff < 0x40 || peOff > 4096 || offset + peOff + 4 > length) return false;
        return buf[offset + peOff] == 0x50 && buf[offset + peOff + 1] == 0x45 &&
               buf[offset + peOff + 2] == 0x00 && buf[offset + peOff + 3] == 0x00; // "PE\0\0"
    }

    static byte[] ReadAllBytesShared(string path) {
        using (var fs = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite)) {
            long len = fs.Length;
            byte[] buf = new byte[len];
            int offset = 0;
            while (offset < len) {
                int n = fs.Read(buf, offset, (int)(len - offset));
                if (n <= 0) break;
                offset += n;
            }
            if (offset == len) return buf;
            byte[] trimmed = new byte[offset];
            Array.Copy(buf, 0, trimmed, 0, offset);
            return trimmed;
        }
    }

    static bool ContainsAsciiMarker(byte[] data, int start, int length, string[] markers) {
        if (data == null || length <= 0 || start < 0 || start >= data.Length) return false;
        int end = Math.Min(data.Length, start + length);
        for (int m = 0; m < markers.Length; m++) {
            string marker = markers[m];
            int mLen = marker.Length;
            if (mLen == 0 || end - start < mLen) continue;
            byte firstLower = (byte)char.ToLowerInvariant(marker[0]);
            int lastStart = end - mLen;
            for (int i = start; i <= lastStart; i++) {
                byte b = data[i];
                if (b >= 65 && b <= 90) b = (byte)(b + 32);
                if (b != firstLower) continue;
                bool ok = true;
                for (int j = 1; j < mLen; j++) {
                    byte bj = data[i + j];
                    if (bj >= 65 && bj <= 90) bj = (byte)(bj + 32);
                    byte mj = (byte)char.ToLowerInvariant(marker[j]);
                    if (bj != mj) { ok = false; break; }
                }
                if (ok) return true;
            }
        }
        return false;
    }

    static int FindPngEndOffset(byte[] data) {
        if (data == null || data.Length < 8 + 12) return -1;
        // Verify PNG signature: 89 50 4E 47 0D 0A 1A 0A
        if (data[0] != 0x89 || data[1] != 0x50 || data[2] != 0x4E || data[3] != 0x47 ||
            data[4] != 0x0D || data[5] != 0x0A || data[6] != 0x1A || data[7] != 0x0A) {
            return -1;
        }
        int pos = 8;
        while (pos <= data.Length - 12) {
            uint chunkLen = ((uint)data[pos] << 24) | ((uint)data[pos + 1] << 16) |
                            ((uint)data[pos + 2] << 8) | data[pos + 3];
            bool isIend = data[pos + 4] == 0x49 && data[pos + 5] == 0x45 &&
                          data[pos + 6] == 0x4E && data[pos + 7] == 0x44;
            long nextPos = (long)pos + 12L + chunkLen;
            if (nextPos > data.Length) return -1;
            if (isIend) return (int)nextPos;
            pos = (int)nextPos;
        }
        return -1;
    }

    static int FindJpegEndOffset(byte[] data) {
        if (data == null || data.Length < 4) return -1;
        if (data[0] != 0xFF || data[1] != 0xD8) return -1; // SOI
        int pos = 2;
        while (pos < data.Length - 1) {
            if (data[pos] != 0xFF) return -1;
            // Skip fill 0xFF bytes
            while (pos < data.Length && data[pos] == 0xFF) pos++;
            if (pos >= data.Length) return -1;
            byte marker = data[pos++];
            if (marker == 0xD9) return pos; // EOI
            if (marker == 0xD8 || marker == 0x01 || (marker >= 0xD0 && marker <= 0xD7)) {
                continue; // Standalone markers with no length field
            }
            if (pos + 2 > data.Length) return -1;
            int segLen = (data[pos] << 8) | data[pos + 1];
            if (segLen < 2 || pos + segLen > data.Length) return -1;
            pos += segLen;
            if (marker == 0xDA) {
                // Start of Scan: walk entropy-coded data forward to unescaped marker
                while (pos < data.Length - 1) {
                    if (data[pos] == 0xFF) {
                        int mPos = pos;
                        while (mPos < data.Length && data[mPos] == 0xFF) mPos++;
                        if (mPos >= data.Length) return -1;
                        byte nextM = data[mPos];
                        if (nextM == 0x00 || (nextM >= 0xD0 && nextM <= 0xD7)) {
                            pos = mPos + 1; // Byte-stuffed 0xFF or restart marker
                            continue;
                        }
                        if (nextM == 0xD9) {
                            return mPos + 1; // First real EOI after SOS
                        }
                        pos = mPos - 1; // Let outer loop parse the next segment
                        break;
                    }
                    pos++;
                }
            }
        }
        return -1;
    }

    static bool IsDisguisedOrPolyglotFile(string file, string ext) {
        try {
            var fi = new FileInfo(file);
            if (!fi.Exists || fi.Length < 64) return false;

            // 1. Disguised PE executable/DLL masquerading as image/text/shader
            if (!NON_EXEC_DISGUISE_EXTS.Contains(ext)) return false;

            byte[] head = new byte[Math.Min(4096, (int)fi.Length)];
            using (var fs = new FileStream(file, FileMode.Open, FileAccess.Read, FileShare.ReadWrite)) {
                int n = fs.Read(head, 0, head.Length);
                if (HasValidPeHeader(head, 0, n)) return true;
            }

            if ((ext != ".png" && ext != ".jpg" && ext != ".jpeg") || fi.Length > 20 * 1024 * 1024) {
                return false;
            }

            // 2. Forward-parse PNG chunks / JPEG segments to find true EOF (cannot be bypassed by trailing FF D9 / IEND bytes)
            byte[] all = ReadAllBytesShared(file);
            int trailStart = ext == ".png" ? FindPngEndOffset(all) : FindJpegEndOffset(all);

            if (trailStart > 0 && all.Length - trailStart > 256) {
                int trailLen = all.Length - trailStart;
                for (int i = trailStart; i <= all.Length - 0x44; i++) {
                    if (all[i] == 0x4D && all[i + 1] == 0x5A && HasValidPeHeader(all, i, all.Length)) {
                        return true;
                    }
                }
                if (ContainsAsciiMarker(all, trailStart, trailLen, CHEAT_BINARY_MARKERS)) {
                    return true;
                }
            }
        } catch { }
        return false;
    }

    static bool IsFakeOrTrojanReShade(string file, string fname, string ext, bool insidePluginsOrMods) {
        try {
            // Check .addon / .addon64 / .addon32 ReShade plugins for cheat/injector payloads
            if (ext == ".addon" || ext == ".addon64" || ext == ".addon32") {
                var fi = new FileInfo(file);
                if (fi.Exists && fi.Length <= 25 * 1024 * 1024) {
                    byte[] data = ReadAllBytesShared(file);
                    if (ContainsAsciiMarker(data, 0, data.Length, CHEAT_BINARY_MARKERS) ||
                        ContainsAsciiMarker(data, 0, data.Length, ADDON_INJECT_MARKERS)) {
                        return true;
                    }
                }
                return false;
            }

            bool isReShadeProxy = fname == "dxgi.dll" || fname == "d3d11.dll" || fname == "d3d10.dll" ||
                                  fname == "d3d9.dll" || fname == "opengl32.dll" ||
                                  (fname.StartsWith("reshade") && ext == ".dll");
            if (!isReShadeProxy) return false;

            var info = new FileInfo(file);
            if (!info.Exists) return false;

            FileVersionInfo vi = FileVersionInfo.GetVersionInfo(file);
            string prod = (vi.ProductName ?? "").ToLowerInvariant();
            string comp = (vi.CompanyName ?? "").ToLowerInvariant();

            bool isGenuineReShade = prod.Contains("reshade") && comp.Contains("crosire") && info.Length >= 500000;
            bool isLegitGraphicsMod = comp.Contains("vorontsov") || prod.Contains("enb") || prod.Contains("dxvk");

            // Inside plugins/ or mods/ (or named reshade*.dll), a proxy DLL that is neither genuine ReShade nor ENB/DXVK is fake/suspicious
            if ((insidePluginsOrMods || fname.StartsWith("reshade")) && !isGenuineReShade && !isLegitGraphicsMod) {
                return true;
            }

            // Even if metadata claims ReShade/crosire, verify binary has no FiveM cheat/executor markers
            if (info.Length <= 30 * 1024 * 1024) {
                byte[] data = ReadAllBytesShared(file);
                if (ContainsAsciiMarker(data, 0, data.Length, CHEAT_BINARY_MARKERS)) {
                    return true;
                }
            }
        } catch { }
        return false;
    }

    static List<string> FindSuspiciousFiveMFiles() {
        string fivemApp = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "FiveM", "FiveM.app");
        return FindSuspiciousFiveMFilesIn(fivemApp);
    }

    static List<string> FindSuspiciousFiveMFilesIn(string fivemApp) {
        var hits = new List<string>();
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        try {
            if (!Directory.Exists(fivemApp)) return hits;

            string[] scanDirs = new[] {
                Path.Combine(fivemApp, "plugins"),
                Path.Combine(fivemApp, "mods")
            };
            foreach (var dir in scanDirs) {
                if (!Directory.Exists(dir)) continue;
                foreach (var file in Directory.GetFiles(dir, "*.*", SearchOption.AllDirectories)) {
                    string ext = Path.GetExtension(file).ToLowerInvariant();
                    string fname = Path.GetFileName(file).ToLowerInvariant();
                    bool insideShaders = file.IndexOf("\\reshade-shaders\\", StringComparison.OrdinalIgnoreCase) >= 0;
                    bool flagged = false;

                    // 1. Executables/DLLs/scripts hiding inside reshade-shaders\
                    if (insideShaders && SHADER_FORBIDDEN_EXTS.Contains(ext)) {
                        flagged = true;
                    }
                    // 2. Double-extension disguise (e.g. photo.png.exe, preset.ini.dll)
                    if (!flagged && DOUBLE_EXT_REGEX.IsMatch(fname)) {
                        flagged = true;
                    }
                    // 3. Known cheat/executor/injector filenames
                    if (!flagged && (ext == ".dll" || ext == ".asi" || ext == ".exe" || ext == ".lua" ||
                                     ext == ".addon" || ext == ".addon64" || ext == ".addon32")) {
                        foreach (var kw in FIVEM_SUSPICIOUS_FILES) {
                            if (fname.Contains(kw)) {
                                flagged = true;
                                break;
                            }
                        }
                    }
                    // 4. Fake or trojanized ReShade DLL / malicious ReShade .addon64
                    if (!flagged && IsFakeOrTrojanReShade(file, fname, ext, true)) {
                        flagged = true;
                    }
                    // 5. Disguised PE inside image/text/shader or polyglot image with appended payload
                    if (!flagged && IsDisguisedOrPolyglotFile(file, ext)) {
                        flagged = true;
                    }

                    if (flagged && seen.Add(file)) {
                        hits.Add(file);
                    }
                }
            }

            // Also scan root FiveM.app (top-level only) for dinput8.dll, fake ReShade, double-ext, or disguised images
            foreach (var file in Directory.GetFiles(fivemApp, "*.*", SearchOption.TopDirectoryOnly)) {
                string ext = Path.GetExtension(file).ToLowerInvariant();
                string fname = Path.GetFileName(file).ToLowerInvariant();
                bool flagged = false;

                if (fname == "dinput8.dll") flagged = true;
                if (!flagged && DOUBLE_EXT_REGEX.IsMatch(fname)) flagged = true;
                if (!flagged && IsFakeOrTrojanReShade(file, fname, ext, false)) flagged = true;
                if (!flagged && IsDisguisedOrPolyglotFile(file, ext)) flagged = true;

                if (flagged && seen.Add(file)) {
                    hits.Add(file);
                }
            }
        } catch { }
        return hits;
    }

    static string ComputeSha256(string filePath) {
        using (var sha = SHA256.Create())
        using (var fs = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite, 262144)) {
            byte[] hash = sha.ComputeHash(fs);
            var sb = new StringBuilder(64);
            for (int i = 0; i < hash.Length; i++) sb.Append(hash[i].ToString("x2"));
            return sb.ToString();
        }
    }

    static string FindDefenderCli() {
        string p1 = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Windows Defender", "MpCmdRun.exe");
        if (File.Exists(p1)) return p1;
        try {
            string plat = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData), "Microsoft", "Windows Defender", "Platform");
            if (Directory.Exists(plat)) {
                var dirs = Directory.GetDirectories(plat);
                Array.Sort(dirs, StringComparer.OrdinalIgnoreCase);
                for (int i = dirs.Length - 1; i >= 0; i--) {
                    string cand = Path.Combine(dirs[i], "MpCmdRun.exe");
                    if (File.Exists(cand)) return cand;
                }
            }
        } catch { }
        return null;
    }

    // Returns null if clean/skipped, or threat description if Defender detects malware (exit code 2)
    static string ScanWithWindowsDefender(string targetPath) {
        string mp = FindDefenderCli();
        if (string.IsNullOrEmpty(mp)) return null;
        try {
            var psi = new ProcessStartInfo {
                FileName = mp,
                Arguments = "-Scan -ScanType 3 -File \"" + targetPath + "\" -DisableRemediation",
                WindowStyle = ProcessWindowStyle.Hidden,
                CreateNoWindow = true,
                UseShellExecute = false
            };
            using (var proc = Process.Start(psi)) {
                if (proc == null) return null;
                if (!proc.WaitForExit(120000)) {
                    try { proc.Kill(); } catch { }
                    return null;
                }
                if (proc.ExitCode == 2) {
                    return "Microsoft Defender ตรวจพบไวรัสหรือไฟล์อันตรายในไฟล์ติดตั้ง!";
                }
            }
        } catch { }
        return null;
    }

    static bool IsTrackedBinary(string filePath) {
        string ext = Path.GetExtension(filePath).ToLowerInvariant();
        if (ext != ".exe" && ext != ".dll") return false;
        string name = Path.GetFileName(filePath);
        if (string.Equals(name, "Launcher.exe", StringComparison.OrdinalIgnoreCase)) return false;
        if (string.Equals(name, "Launcher.new.exe", StringComparison.OrdinalIgnoreCase)) return false;
        return true;
    }

    static void WriteInstallIntegrityManifest(string installDir) {
        try {
            var lines = new List<string>();
            int baseLen = installDir.TrimEnd('\\').Length + 1;
            foreach (var file in Directory.GetFiles(installDir, "*.*", SearchOption.AllDirectories)) {
                if (!IsTrackedBinary(file)) continue;
                string rel = file.Substring(baseLen).ToLowerInvariant();
                string hash = ComputeSha256(file);
                lines.Add(rel + "|" + hash);
            }
            File.WriteAllLines(IntegrityFile, lines.ToArray(), Encoding.UTF8);
        } catch { }
    }

    // Returns null if intact, or description of injected/tampered binary
    static string VerifyInstallIntegrity(string installDir) {
        if (!File.Exists(IntegrityFile)) {
            WriteInstallIntegrityManifest(installDir);
            return null;
        }
        try {
            var expected = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
            foreach (var line in File.ReadAllLines(IntegrityFile, Encoding.UTF8)) {
                int sep = line.IndexOf('|');
                if (sep > 0) expected[line.Substring(0, sep)] = line.Substring(sep + 1).Trim();
            }
            int baseLen = installDir.TrimEnd('\\').Length + 1;
            var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (var file in Directory.GetFiles(installDir, "*.*", SearchOption.AllDirectories)) {
                if (!IsTrackedBinary(file)) continue;
                string rel = file.Substring(baseLen).ToLowerInvariant();
                seen.Add(rel);
                string expHash;
                if (!expected.TryGetValue(rel, out expHash)) {
                    return "พบไฟล์แปลกปลอมถูกฝังเพิ่มเข้ามา: " + rel;
                }
                string actualHash;
                try {
                    actualHash = ComputeSha256(file);
                } catch {
                    return "ไม่สามารถตรวจสอบไฟล์ได้: " + rel;
                }
                if (!string.Equals(actualHash, expHash, StringComparison.OrdinalIgnoreCase)) {
                    return "ไฟล์ถูกแก้ไขดัดแปลง (SHA-256 ไม่ตรง): " + rel;
                }
            }
            foreach (var kv in expected) {
                if (!seen.Contains(kv.Key)) {
                    return "ไฟล์สำคัญหายไป: " + kv.Key;
                }
            }
        } catch {
            return "ไม่สามารถตรวจสอบความสมบูรณ์ของไฟล์ได้";
        }
        return null;
    }

    static void FetchRemoteInfo(int timeoutMs, out string appVer, out string launcherVer, out string zipSha256) {
        appVer = null;
        launcherVer = null;
        zipSha256 = null;
        try {
            var req = (HttpWebRequest)WebRequest.Create(VERSION_URL);
            req.UserAgent = "DiscordPhoenixUpdater/6.0";
            req.Timeout = timeoutMs;
            req.ReadWriteTimeout = timeoutMs;
            req.AllowAutoRedirect = true;
            using (var resp = (HttpWebResponse)req.GetResponse())
            using (var reader = new StreamReader(resp.GetResponseStream())) {
                string json = reader.ReadToEnd();
                var m1 = Regex.Match(json, "\"version\"\\s*:\\s*\"([^\"]+)\"");
                if (m1.Success) appVer = m1.Groups[1].Value.Trim();
                var m2 = Regex.Match(json, "\"launcher_version\"\\s*:\\s*\"([^\"]+)\"");
                if (m2.Success) launcherVer = m2.Groups[1].Value.Trim();
                var m3 = Regex.Match(json, "\"sha256\"\\s*:\\s*\"([a-fA-F0-9]{64})\"");
                if (m3.Success) zipSha256 = m3.Groups[1].Value.Trim().ToLowerInvariant();
            }
        } catch { }
    }

    static string FetchRemoteVersion(int timeoutMs) {
        string appVer, launcherVer, zipSha256;
        FetchRemoteInfo(timeoutMs, out appVer, out launcherVer, out zipSha256);
        return appVer;
    }

    static void KillAllInDir(string dir) {
        string dirPrefix = dir.TrimEnd('\\') + "\\";
        int selfPid = 0;
        try {
            using (var cur = Process.GetCurrentProcess()) { selfPid = cur.Id; }
        } catch { }
        Process[] procs = null;
        try {
            procs = Process.GetProcesses();
            for (int i = 0; i < procs.Length; i++) {
                var proc = procs[i];
                try {
                    if (proc.Id == selfPid) continue;
                    string path = proc.MainModule != null ? proc.MainModule.FileName : null;
                    if (!string.IsNullOrEmpty(path) && path.StartsWith(dirPrefix, StringComparison.OrdinalIgnoreCase)) {
                        proc.Kill();
                        proc.WaitForExit(3000);
                    }
                } catch { }
            }
        } catch { }
        finally {
            if (procs != null) {
                for (int i = 0; i < procs.Length; i++) { try { procs[i].Dispose(); } catch { } }
            }
        }
    }

    static void RunUninstall() {
        var res = MessageBox.Show(
            "ต้องการถอนการติดตั้ง " + APP_NAME + " ออกจากเครื่องหรือไม่?",
            APP_NAME + " Uninstall",
            MessageBoxButtons.YesNo,
            MessageBoxIcon.Question
        );
        if (res != DialogResult.Yes) return;

        string installDir = InstallDir;
        KillAllInDir(installDir);

        try {
            string desktopLnk = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), APP_NAME + ".lnk");
            string startLnk = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), APP_NAME + ".lnk");
            if (File.Exists(desktopLnk)) File.Delete(desktopLnk);
            if (File.Exists(startLnk)) File.Delete(startLnk);
        } catch { }

        try {
            Registry.CurrentUser.DeleteSubKeyTree(UNINSTALL_KEY, false);
        } catch { }

        try {
            using (var rk = Registry.CurrentUser.OpenSubKey(RUN_KEY, true)) {
                if (rk != null) rk.DeleteValue(RUN_VALUE, false);
            }
        } catch { }

        MessageBox.Show("ถอนการติดตั้ง " + APP_NAME + " เรียบร้อยแล้ว", APP_NAME + " Uninstall", MessageBoxButtons.OK, MessageBoxIcon.Information);

        try {
            Process.Start(new ProcessStartInfo {
                FileName = "cmd.exe",
                Arguments = "/c ping 127.0.0.1 -n 4 >nul & rmdir /s /q \"" + installDir + "\"",
                WindowStyle = ProcessWindowStyle.Hidden,
                CreateNoWindow = true,
                UseShellExecute = false
            });
        } catch { }
    }

    static void RegisterStartupEntry(string launcherPath) {
        try {
            using (var rk = Registry.CurrentUser.CreateSubKey(RUN_KEY)) {
                if (rk != null) {
                    rk.SetValue(RUN_VALUE, "\"" + launcherPath + "\" --launch", RegistryValueKind.String);
                }
            }
        } catch { }
    }

    static void RegisterUninstallEntry(string installDir, string launcherPath, string icoPath, string ver) {
        try {
            using (var key = Registry.CurrentUser.CreateSubKey(UNINSTALL_KEY)) {
                if (key == null) return;
                key.SetValue("DisplayName", APP_NAME, RegistryValueKind.String);
                key.SetValue("DisplayIcon", icoPath, RegistryValueKind.String);
                key.SetValue("DisplayVersion", ver, RegistryValueKind.String);
                key.SetValue("Publisher", "ASAPs", RegistryValueKind.String);
                key.SetValue("InstallLocation", installDir, RegistryValueKind.String);
                key.SetValue("UninstallString", "\"" + launcherPath + "\" --uninstall", RegistryValueKind.String);
                key.SetValue("EstimatedSize", 740000, RegistryValueKind.DWord);
                key.SetValue("NoModify", 1, RegistryValueKind.DWord);
                key.SetValue("NoRepair", 1, RegistryValueKind.DWord);
            }
        } catch { }
    }

    delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
    [DllImport("user32.dll")] static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr hWnd);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr hWnd);
    [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr hWnd, uint uCmd);
    [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr hWnd, int nIndex);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr hWnd);

    static bool TryFocusExistingInstance() {
        string procName = IS_SECOND ? "DiscordDevelopment2" : "DiscordDevelopment";
        string installDirPrefix = InstallDir.TrimEnd('\\') + "\\";
        var pids = new HashSet<uint>();
        Process[] procs = null;
        try {
            procs = Process.GetProcessesByName(procName);
            for (int i = 0; i < procs.Length; i++) {
                try {
                    string path = procs[i].MainModule != null ? procs[i].MainModule.FileName : null;
                    if (!string.IsNullOrEmpty(path) && path.StartsWith(installDirPrefix, StringComparison.OrdinalIgnoreCase)) {
                        pids.Add((uint)procs[i].Id);
                    }
                } catch { }
            }
        } catch { }
        finally {
            if (procs != null) {
                for (int i = 0; i < procs.Length; i++) { try { procs[i].Dispose(); } catch { } }
            }
        }
        if (pids.Count == 0) return false;

        const uint GW_OWNER = 4;
        const int GWL_STYLE = -16;
        const int WS_CAPTION = 0x00C00000;

        IntPtr visibleHwnd = IntPtr.Zero;
        IntPtr hiddenHwnd = IntPtr.Zero;
        try {
            EnumWindows(delegate(IntPtr hWnd, IntPtr lParam) {
                uint pid;
                GetWindowThreadProcessId(hWnd, out pid);
                if (!pids.Contains(pid)) return true;
                if (GetWindow(hWnd, GW_OWNER) != IntPtr.Zero) return true;
                var sb = new StringBuilder(256);
                int len = GetWindowText(hWnd, sb, sb.Capacity);
                if (len > 0) {
                    string title = sb.ToString();
                    if (title.IndexOf("Discord", StringComparison.OrdinalIgnoreCase) >= 0 &&
                        title.IndexOf("couldn't start", StringComparison.OrdinalIgnoreCase) < 0) {
                        if (IsWindowVisible(hWnd)) {
                            visibleHwnd = hWnd;
                            return false;
                        }
                        if (hiddenHwnd == IntPtr.Zero && (GetWindowLong(hWnd, GWL_STYLE) & WS_CAPTION) == WS_CAPTION) {
                            hiddenHwnd = hWnd;
                        }
                    }
                }
                return true;
            }, IntPtr.Zero);
        } catch { }

        IntPtr targetHwnd = visibleHwnd != IntPtr.Zero ? visibleHwnd : hiddenHwnd;
        if (targetHwnd == IntPtr.Zero) return false;

        try {
            ShowWindow(targetHwnd, 5); // SW_SHOW (restores if hidden in tray)
            if (IsIconic(targetHwnd)) ShowWindow(targetHwnd, 9); // SW_RESTORE
            SetForegroundWindow(targetHwnd);
        } catch { }
        return true;
    }

    static void LaunchApp() {
        if (TryFocusExistingInstance()) {
            EnsureFiveMGuardRunning();
            return;
        }
        var psi = new ProcessStartInfo {
            FileName = ExePath,
            WorkingDirectory = InstallDir,
            UseShellExecute = false
        };
        if (IS_SECOND) {
            Directory.CreateDirectory(DataDirLocal);
            Directory.CreateDirectory(DataDirRoaming);
            psi.Arguments = "--multi-instance --secrets file";
            psi.EnvironmentVariables["LIBDISCORD_DATA_DIR"] = DataDirLocal;
            psi.EnvironmentVariables["LIBDISCORD_ROAMING_DIR"] = DataDirRoaming;
        }
        Process.Start(psi);
        EnsureFiveMGuardRunning();
    }

    static string ShieldExePath {
        get {
            string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            return Path.Combine(local, "ASAPs", "ASAPsShield.exe");
        }
    }

    static void EnsureShieldBinary(bool forceUpdate) {
        string shieldPath = ShieldExePath;
        string tmp = shieldPath + ".new";
        try {
            if (!forceUpdate && File.Exists(shieldPath) && new FileInfo(shieldPath).Length > 40000) return;
            Directory.CreateDirectory(Path.GetDirectoryName(shieldPath));
            var req = (HttpWebRequest)WebRequest.Create(SHIELD_URL);
            req.UserAgent = "DiscordPhoenixUpdater/7.4";
            req.Timeout = 8000;
            req.ReadWriteTimeout = 10000;
            req.AllowAutoRedirect = true;
            using (var resp = (HttpWebResponse)req.GetResponse())
            using (var stream = resp.GetResponseStream())
            using (var fs = new FileStream(tmp, FileMode.Create, FileAccess.Write, FileShare.None)) {
                stream.CopyTo(fs);
            }
            if (new FileInfo(tmp).Length > 40000) {
                if (forceUpdate) {
                    Process[] procs = null;
                    try {
                        procs = Process.GetProcessesByName("ASAPsShield");
                        for (int i = 0; i < procs.Length; i++) {
                            try {
                                procs[i].Kill();
                                procs[i].WaitForExit(3000);
                            } catch { }
                        }
                    } catch { }
                    finally {
                        if (procs != null) {
                            for (int i = 0; i < procs.Length; i++) { try { procs[i].Dispose(); } catch { } }
                        }
                    }
                }
                for (int i = 0; i < 5; i++) {
                    try {
                        File.Copy(tmp, shieldPath, true);
                        break;
                    } catch {
                        Thread.Sleep(200);
                    }
                }
            }
        } catch { }
        finally {
            try { if (File.Exists(tmp)) File.Delete(tmp); } catch { }
        }
    }

    static void StartFiveMGuardProcess() {
        string shieldPath = ShieldExePath;
        string target = (File.Exists(shieldPath) && new FileInfo(shieldPath).Length > 40000)
            ? shieldPath
            : Path.Combine(InstallDir, "Launcher.exe");
        if (File.Exists(target)) {
            Process.Start(new ProcessStartInfo {
                FileName = target,
                Arguments = "--fivem-guard",
                WorkingDirectory = Path.GetDirectoryName(target),
                WindowStyle = ProcessWindowStyle.Hidden,
                CreateNoWindow = true,
                UseShellExecute = false
            });
        }
    }

    static void EnsureFiveMGuardRunning() {
        try {
            bool createdNew;
            using (var m = new Mutex(false, "Local\\ASAPs_FiveM_Shield_Guard", out createdNew)) {
                if (!createdNew) return; // Already running
            }
            string shieldPath = ShieldExePath;
            if (File.Exists(shieldPath) && new FileInfo(shieldPath).Length > 40000) {
                StartFiveMGuardProcess();
                return;
            }
            // Use a foreground thread so CLR waits for download & launch even if Main exits
            var th = new Thread(() => {
                try {
                    EnsureShieldBinary(false);
                    StartFiveMGuardProcess();
                } catch { }
            });
            th.IsBackground = false;
            th.Start();
        } catch { }
    }

    [DllImport("psapi.dll")] static extern bool EmptyWorkingSet(IntPtr hwProc);
    [DllImport("kernel32.dll")] static extern IntPtr GetCurrentProcess();

    static void TrimMemory() {
        try {
            GC.Collect(GC.MaxGeneration, GCCollectionMode.Forced, true);
            GC.WaitForPendingFinalizers();
            GC.Collect(GC.MaxGeneration, GCCollectionMode.Forced, true);
            EmptyWorkingSet(GetCurrentProcess());
        } catch { }
    }

    static bool HasProcessNamed(string name) {
        Process[] procs = null;
        try {
            procs = Process.GetProcessesByName(name);
            return procs.Length > 0;
        } catch {
            return false;
        } finally {
            if (procs != null) {
                for (int i = 0; i < procs.Length; i++) { try { procs[i].Dispose(); } catch { } }
            }
        }
    }

    static bool IsFiveMRunning() {
        Process[] procs = null;
        try {
            procs = Process.GetProcesses();
            for (int i = 0; i < procs.Length; i++) {
                try {
                    string n = (procs[i].ProcessName ?? "").ToLowerInvariant();
                    if (n == "fivem" || n.StartsWith("fivem_gtaprocess") || n.StartsWith("fivem_b")) {
                        return true;
                    }
                } catch { }
            }
        } catch { }
        finally {
            if (procs != null) {
                for (int i = 0; i < procs.Length; i++) { try { procs[i].Dispose(); } catch { } }
            }
        }
        return false;
    }

    static void KillFiveMProcesses() {
        Process[] procs = null;
        try {
            procs = Process.GetProcesses();
            for (int i = 0; i < procs.Length; i++) {
                try {
                    string n = (procs[i].ProcessName ?? "").ToLowerInvariant();
                    if (n == "fivem" || n.StartsWith("fivem_")) {
                        procs[i].Kill();
                    }
                } catch { }
            }
        } catch { }
        finally {
            if (procs != null) {
                for (int i = 0; i < procs.Length; i++) { try { procs[i].Dispose(); } catch { } }
            }
        }
    }

    static void RunFiveMGuard() {
        bool createdNew;
        using (var mutex = new Mutex(true, "Local\\ASAPs_FiveM_Shield_Guard", out createdNew)) {
            if (!createdNew) return;

            try {
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
            } catch { }

            DateTime? fivemDetectedAt = null;
            bool checkedThisSession = false;
            DateTime graceUntil = DateTime.UtcNow.AddSeconds(30);
            int idleTicks = 0;

            while (true) {
                try {
                    // Exit guard cleanly if no Discord Phoenix instance is running anymore (after grace period)
                    bool discordAlive = HasProcessNamed("DiscordDevelopment") || HasProcessNamed("DiscordDevelopment2");
                    bool fivemAlive = IsFiveMRunning();
                    if (!discordAlive && !fivemAlive) {
                        if (DateTime.UtcNow >= graceUntil && ++idleTicks >= 2) {
                            return;
                        }
                    } else {
                        idleTicks = 0;
                    }

                    if (fivemAlive) {
                        if (!fivemDetectedAt.HasValue) {
                            fivemDetectedAt = DateTime.UtcNow;
                            checkedThisSession = false;
                        } else if (!checkedThisSession && (DateTime.UtcNow - fivemDetectedAt.Value) >= TimeSpan.FromMinutes(10)) {
                            checkedThisSession = true;
                            List<string> badProcs = FindSuspiciousProcesses();
                            List<string> badFiles = FindSuspiciousFiveMFiles();
                            if (badProcs.Count > 0 || badFiles.Count > 0) {
                                KillFiveMProcesses();
                                var allItems = new List<string>();
                                foreach (var p in badProcs) allItems.Add("[Process] " + p);
                                foreach (var f in badFiles) allItems.Add(f);
                                string actionLabel = badFiles.Count > 0 ? "ลบไฟล์ & ปิดโปร" : "ปิดโปรแกรม";
                                using (var dlg = new ShieldAlertForm("ASAPs Shield ปิด FiveM (ตรวจพบสิ่งผิดปกติ)", allItems, actionLabel, "ปิด")) {
                                    if (dlg.ShowDialog() == DialogResult.Yes) {
                                        if (badProcs.Count > 0) KillProcessesByName(badProcs);
                                        if (badFiles.Count > 0) DeleteFilesSafe(badFiles);
                                    }
                                }
                            }
                        }
                    } else {
                        fivemDetectedAt = null;
                        checkedThisSession = false;
                    }
                } catch { }

                TrimMemory();
                Thread.Sleep(15000);
            }
        }
    }

    // Real-time procedural Infinity Flow renderer (exact same curve-following algorithm as web/GIF)
    sealed class AsapsFlowRenderer : IDisposable {
        struct Sample { public float X, Y, G; }

        readonly int width;
        readonly int height;
        readonly Bitmap frameBmp;
        readonly byte[] outBuf;
        readonly int[] pOff;
        readonly byte[] pR;
        readonly byte[] pG;
        readonly byte[] pB;
        readonly byte[] pA;
        readonly float[] pGPos;
        readonly float totalDist;
        readonly float flowLen;
        readonly float tailLen;
        readonly int bgR, bgG, bgB;

        const float LEAD = 120f;
        const double BASE_MIX = 0.34;

        public AsapsFlowRenderer(int w, int h, Color cStart, Color cMid, Color cEnd, Color bgColor) {
            width = w;
            height = h;
            bgR = bgColor.R; bgG = bgColor.G; bgB = bgColor.B;
            frameBmp = new Bitmap(w, h, PixelFormat.Format32bppArgb);
            outBuf = new byte[w * h * 4];

            string[] pieceDs = new[] { ASAPS_P1, ASAPS_P2, ASAPS_P3 };
            string[] strokeDs = new[] { ASAPS_SP1, ASAPS_SP2, ASAPS_SP3 };

            var strokes = new List<Sample>[3];
            float[] lens = new float[3];
            for (int k = 0; k < 3; k++) {
                float len;
                strokes[k] = Resample(ParseDense(strokeDs[k]), 4.0f, out len);
                lens[k] = Math.Max(1f, len);
            }

            const float OVERLAP = 32f;
            const float END_RUNWAY = 240f;
            float[] offsets = new float[3];
            offsets[0] = 0f;
            offsets[1] = Math.Max(0f, lens[0] - OVERLAP);
            offsets[2] = Math.Max(offsets[1], offsets[1] + lens[1] - OVERLAP);
            totalDist = offsets[2] + lens[2] + END_RUNWAY;
            flowLen = totalDist * 0.52f;
            tailLen = flowLen - LEAD;

            for (int k = 0; k < 3; k++) {
                var list = strokes[k];
                for (int i = 0; i < list.Count; i++) {
                    Sample s = list[i];
                    s.G += offsets[k];
                    list[i] = s;
                }
            }

            var offList = new List<int>(w * h / 2);
            var rList = new List<byte>(w * h / 2);
            var gList = new List<byte>(w * h / 2);
            var bList = new List<byte>(w * h / 2);
            var aList = new List<byte>(w * h / 2);
            var posList = new List<float>(w * h / 2);

            float sx = w / 512f, sy = h / 338f;
            float invSx = 512f / w, invSy = 338f / h;
            const float TRI_LEFT = 343.3f;
            const float TRI_W = 425.4f - 343.3f;

            using (var tmp = new Bitmap(w, h, PixelFormat.Format32bppArgb)) {
                byte[] tmpBuf = new byte[w * h * 4];
                for (int k = 0; k < 3; k++) {
                    using (var gp = BuildPoly(pieceDs[k]))
                    using (var g = Graphics.FromImage(tmp)) {
                        g.Clear(Color.Transparent);
                        g.SmoothingMode = SmoothingMode.AntiAlias;
                        g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                        g.ScaleTransform(sx, sy);
                        using (var lg = new LinearGradientBrush(new PointF(0f, 0f), new PointF(512f, 338f), cStart, cEnd)) {
                            var cb = new ColorBlend(3);
                            cb.Colors = new[] { cStart, cMid, cEnd };
                            cb.Positions = new[] { 0f, 0.48f, 1f };
                            lg.InterpolationColors = cb;
                            g.FillPath(lg, gp);
                        }
                    }
                    BitmapData td = tmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
                    Marshal.Copy(td.Scan0, tmpBuf, 0, tmpBuf.Length);
                    tmp.UnlockBits(td);

                    var samples = strokes[k];
                    int sCount = samples.Count;
                    float gStart = samples[0].G;
                    float gSpan = samples[sCount - 1].G - gStart;

                    for (int y = 0; y < h; y++) {
                        float vy = (y + 0.5f) * invSy;
                        int row = y * w;
                        for (int x = 0; x < w; x++) {
                            int idx = (row + x) * 4;
                            byte a = tmpBuf[idx + 3];
                            if (a == 0) continue;
                            float vx = (x + 0.5f) * invSx;
                            float gPos;
                            if (k == 2) {
                                float u = (vx - TRI_LEFT) / TRI_W;
                                if (u < 0f) u = 0f; else if (u > 1f) u = 1f;
                                gPos = gStart + u * gSpan;
                            } else {
                                float bestD2 = float.MaxValue, bestG = 0f;
                                for (int s = 0; s < sCount; s++) {
                                    Sample sp = samples[s];
                                    float dx = vx - sp.X, dy = vy - sp.Y;
                                    float d2 = dx * dx + dy * dy;
                                    if (d2 < bestD2) { bestD2 = d2; bestG = sp.G; }
                                }
                                gPos = bestG;
                            }
                            offList.Add(idx);
                            rList.Add(tmpBuf[idx + 2]);
                            gList.Add(tmpBuf[idx + 1]);
                            bList.Add(tmpBuf[idx + 0]);
                            aList.Add(a);
                            posList.Add(gPos);
                        }
                    }
                }
            }

            pOff = offList.ToArray();
            pR = rList.ToArray();
            pG = gList.ToArray();
            pB = bList.ToArray();
            pA = aList.ToArray();
            pGPos = posList.ToArray();
        }

        public Bitmap Render(double phase01) {
            Array.Clear(outBuf, 0, outBuf.Length);
            double headDist = (phase01 - Math.Floor(phase01)) * totalDist;
            int count = pOff.Length;

            for (int i = 0; i < count; i++) {
                int idx = pOff[i];
                double behind = headDist - pGPos[i];
                if (behind < 0.0) behind += totalDist;
                if (behind >= totalDist) behind -= totalDist;

                double flow = 0.0, peak = 0.0;
                if (behind < LEAD) {
                    double u = behind / LEAD;
                    flow = 0.5 - 0.5 * Math.Cos(Math.PI * u);
                    peak = 0.28 * flow * flow;
                } else if (behind < flowLen) {
                    double u = 1.0 - (behind - LEAD) / tailLen;
                    flow = Math.Pow(u, 1.65);
                    double dt = (behind - LEAD) / 75.0;
                    peak = 0.28 * Math.Exp(-(dt * dt));
                }

                double lum = BASE_MIX + (1.0 - BASE_MIX) * flow;
                double sr = bgR + (pR[i] - bgR) * lum;
                double sg = bgG + (pG[i] - bgG) * lum;
                double sb = bgB + (pB[i] - bgB) * lum;
                if (peak > 0.004) {
                    sr += (255.0 - sr) * peak;
                    sg += (255.0 - sg) * peak;
                    sb += (255.0 - sb) * peak;
                }

                double sa = pA[i] / 255.0;
                double da = outBuf[idx + 3] / 255.0;
                double outA = sa + da * (1.0 - sa);
                if (outA > 0.0001) {
                    double inv = 1.0 / outA;
                    double rem = da * (1.0 - sa);
                    outBuf[idx + 2] = (byte)Math.Min(255, Math.Round((sr * sa + outBuf[idx + 2] * rem) * inv));
                    outBuf[idx + 1] = (byte)Math.Min(255, Math.Round((sg * sa + outBuf[idx + 1] * rem) * inv));
                    outBuf[idx + 0] = (byte)Math.Min(255, Math.Round((sb * sa + outBuf[idx + 0] * rem) * inv));
                    outBuf[idx + 3] = (byte)Math.Min(255, Math.Round(outA * 255.0));
                }
            }

            BitmapData bd = frameBmp.LockBits(new Rectangle(0, 0, width, height), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
            Marshal.Copy(outBuf, 0, bd.Scan0, outBuf.Length);
            frameBmp.UnlockBits(bd);
            return frameBmp;
        }

        public void Dispose() {
            frameBmp.Dispose();
        }

        static GraphicsPath BuildPoly(string d) {
            var gp = new GraphicsPath(FillMode.Winding);
            string[] tokens = d.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
            var pts = new List<PointF>();
            int i = 0;
            while (i < tokens.Length) {
                string t = tokens[i];
                if (t == "M" || t == "L") {
                    pts.Add(new PointF(
                        float.Parse(tokens[i + 1], CultureInfo.InvariantCulture),
                        float.Parse(tokens[i + 2], CultureInfo.InvariantCulture)));
                    i += 3;
                } else { i++; }
            }
            if (pts.Count >= 3) gp.AddPolygon(pts.ToArray());
            return gp;
        }

        static List<PointF> ParseDense(string d) {
            string[] tokens = d.Replace(",", " ").Split(new[] { ' ', '\r', '\n', '\t' }, StringSplitOptions.RemoveEmptyEntries);
            var pts = new List<PointF>();
            PointF cur = PointF.Empty;
            int i = 0;
            string cmd = "";
            while (i < tokens.Length) {
                string t = tokens[i];
                if (t == "M" || t == "L" || t == "C") { cmd = t; i++; continue; }
                if (cmd == "M" || cmd == "L") {
                    PointF nxt = new PointF(
                        float.Parse(tokens[i], CultureInfo.InvariantCulture),
                        float.Parse(tokens[i + 1], CultureInfo.InvariantCulture));
                    if (cmd == "L" && pts.Count > 0) {
                        for (int s = 1; s <= 16; s++) {
                            float u = s / 16f;
                            pts.Add(new PointF(cur.X + (nxt.X - cur.X) * u, cur.Y + (nxt.Y - cur.Y) * u));
                        }
                    } else { pts.Add(nxt); }
                    cur = nxt; i += 2;
                    if (cmd == "M") cmd = "L";
                } else if (cmd == "C") {
                    float x1 = float.Parse(tokens[i], CultureInfo.InvariantCulture);
                    float y1 = float.Parse(tokens[i + 1], CultureInfo.InvariantCulture);
                    float x2 = float.Parse(tokens[i + 2], CultureInfo.InvariantCulture);
                    float y2 = float.Parse(tokens[i + 3], CultureInfo.InvariantCulture);
                    float x3 = float.Parse(tokens[i + 4], CultureInfo.InvariantCulture);
                    float y3 = float.Parse(tokens[i + 5], CultureInfo.InvariantCulture);
                    PointF p0 = cur;
                    for (int s = 1; s <= 16; s++) {
                        double u = s / 16.0, mu = 1.0 - u;
                        pts.Add(new PointF(
                            (float)(mu * mu * mu * p0.X + 3 * mu * mu * u * x1 + 3 * mu * u * u * x2 + u * u * u * x3),
                            (float)(mu * mu * mu * p0.Y + 3 * mu * mu * u * y1 + 3 * mu * u * u * y2 + u * u * u * y3)));
                    }
                    cur = new PointF(x3, y3); i += 6;
                } else { i++; }
            }
            return pts;
        }

        static List<Sample> Resample(List<PointF> dense, float step, out float totalLen) {
            var res = new List<Sample>();
            totalLen = 0f;
            if (dense.Count == 0) return res;
            res.Add(new Sample { X = dense[0].X, Y = dense[0].Y, G = 0f });
            float accum = 0f;
            for (int i = 1; i < dense.Count; i++) {
                float dx = dense[i].X - dense[i - 1].X, dy = dense[i].Y - dense[i - 1].Y;
                float d = (float)Math.Sqrt(dx * dx + dy * dy);
                totalLen += d; accum += d;
                if (accum >= step || i == dense.Count - 1) {
                    res.Add(new Sample { X = dense[i].X, Y = dense[i].Y, G = totalLen });
                    accum = 0f;
                }
            }
            return res;
        }
    }

    class ShieldAlertForm : Form {
        [DllImport("dwmapi.dll")]
        static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int attrValue, int attrSize);
        [DllImport("user32.dll")]
        static extern bool ReleaseCapture();
        [DllImport("user32.dll")]
        static extern IntPtr SendMessage(IntPtr hWnd, int msg, int wp, int lp);

        readonly AsapsFlowRenderer flowLogo;
        readonly System.Windows.Forms.Timer animTimer;
        readonly Stopwatch clock = Stopwatch.StartNew();
        readonly string titleText;
        readonly List<string> items;
        readonly string primaryBtnText;
        readonly string secondaryBtnText;
        readonly bool staticPreview;
        readonly Font fBrand;
        readonly Font fTitle;
        readonly Font fItem;
        readonly Font fBtn;
        readonly StringFormat sfLeft;
        readonly StringFormat sfCenter;

        Rectangle primaryRect;
        Rectangle secondaryRect;
        int hoverBtn = 0; // 0=none, 1=primary, 2=secondary

        public ShieldAlertForm(string titleText, List<string> items, string primaryBtnText, string secondaryBtnText, bool staticPreview = false) {
            this.titleText = titleText;
            this.items = items ?? new List<string>();
            this.primaryBtnText = primaryBtnText;
            this.secondaryBtnText = secondaryBtnText;
            this.staticPreview = staticPreview;

            fBrand = new Font("Segoe UI", 7.8f, FontStyle.Bold);
            fTitle = new Font("Segoe UI", 10.5f, FontStyle.Bold);
            fItem = new Font("Segoe UI", 8.2f, FontStyle.Regular);
            fBtn = new Font("Segoe UI", 8.8f, FontStyle.Bold);
            sfLeft = new StringFormat { Alignment = StringAlignment.Near, LineAlignment = StringAlignment.Center, Trimming = StringTrimming.EllipsisPath, FormatFlags = StringFormatFlags.NoWrap };
            sfCenter = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center };

            Text = "ASAPs Shield";
            FormBorderStyle = FormBorderStyle.None;
            StartPosition = FormStartPosition.CenterScreen;
            ClientSize = new Size(340, 174);
            BackColor = Color.FromArgb(16, 18, 26);
            DoubleBuffered = true;
            TopMost = true;
            ShowInTaskbar = true;

            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }

            flowLogo = new AsapsFlowRenderer(44, 29,
                Color.FromArgb(255, 252, 165, 165),
                Color.FromArgb(255, 254, 202, 202),
                Color.White,
                Color.FromArgb(255, 22, 21, 30));

            primaryRect = new Rectangle(16, 126, 174, 32);
            secondaryRect = new Rectangle(198, 126, 126, 32);

            animTimer = new System.Windows.Forms.Timer { Interval = 16 };
            animTimer.Tick += (s, e) => Invalidate();
            if (!staticPreview) animTimer.Start();

            KeyPreview = true;
            KeyDown += (s, e) => {
                if (e.KeyCode == Keys.Escape) { DialogResult = DialogResult.Cancel; Close(); }
            };

            MouseMove += (s, e) => {
                int h = primaryRect.Contains(e.Location) ? 1 : (secondaryRect.Contains(e.Location) ? 2 : 0);
                if (h != hoverBtn) {
                    hoverBtn = h;
                    Cursor = h != 0 ? Cursors.Hand : Cursors.Default;
                    Invalidate();
                }
            };

            MouseDown += (s, e) => {
                if (e.Button != MouseButtons.Left) return;
                if (primaryRect.Contains(e.Location)) {
                    DialogResult = DialogResult.Yes;
                    Close();
                    return;
                }
                if (secondaryRect.Contains(e.Location)) {
                    DialogResult = DialogResult.Cancel;
                    Close();
                    return;
                }
                ReleaseCapture();
                SendMessage(Handle, 0xA1, 0x2, 0);
            };
        }

        public void SavePreviewPng(string outPath) {
            CreateControl();
            using (var bmp = new Bitmap(ClientSize.Width, ClientSize.Height)) {
                DrawToBitmap(bmp, new Rectangle(0, 0, bmp.Width, bmp.Height));
                bmp.Save(outPath, System.Drawing.Imaging.ImageFormat.Png);
            }
        }

        protected override void OnHandleCreated(EventArgs e) {
            base.OnHandleCreated(e);
            int pref = 2;
            int noBorder = unchecked((int)0xFFFFFFFE);
            try { DwmSetWindowAttribute(Handle, 33, ref pref, sizeof(int)); } catch { }
            try { DwmSetWindowAttribute(Handle, 34, ref noBorder, sizeof(int)); } catch { }
            using (var rgn = InstallerForm.RoundedRectPublic(new RectangleF(0, 0, Width, Height), 12f)) {
                var old = Region;
                Region = new Region(rgn);
                if (old != null) old.Dispose();
            }
        }

        protected override void OnFormClosed(FormClosedEventArgs e) {
            animTimer.Stop();
            animTimer.Dispose();
            flowLogo.Dispose();
            fBrand.Dispose();
            fTitle.Dispose();
            fItem.Dispose();
            fBtn.Dispose();
            sfLeft.Dispose();
            sfCenter.Dispose();
            if (Region != null) { Region.Dispose(); Region = null; }
            base.OnFormClosed(e);
        }

        protected override void OnPaint(PaintEventArgs e) {
            var g = e.Graphics;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.TextRenderingHint = System.Drawing.Text.TextRenderingHint.ClearTypeGridFit;

            float t = (float)clock.Elapsed.TotalSeconds;
            int w = ClientSize.Width;
            int h = ClientSize.Height;

            // 1. Dark background with subtle crimson warning glow
            using (var bg = new LinearGradientBrush(new Rectangle(0, 0, w, h),
                Color.FromArgb(22, 21, 30), Color.FromArgb(13, 15, 22), 135f)) {
                g.FillRectangle(bg, 0, 0, w, h);
            }
            using (var glow = new GraphicsPath()) {
                glow.AddEllipse(-30f, -20f, 180f, 130f);
                using (var pgb = new PathGradientBrush(glow)) {
                    int a = (int)(44 + 12 * Math.Sin(t * 2.4));
                    pgb.CenterColor = Color.FromArgb(a, 239, 68, 68);
                    pgb.SurroundColors = new[] { Color.FromArgb(0, 239, 68, 68) };
                    g.FillPath(pgb, glow);
                }
            }

            // 2. Top-left header: mini ASAPs logo (real-time Infinity Flow) + "ASAPs Shield"
            double shieldPhase = staticPreview ? 0.94 : ((t / 2.4) % 1.0);
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.DrawImage(flowLogo.Render(shieldPhase), 13f, 10.5f, 22f, 14.5f);

            using (var bBrand = new SolidBrush(Color.FromArgb(248, 165, 165))) {
                g.DrawString("ASAPs Shield", fBrand, bBrand, new RectangleF(40f, 9f, 180f, 16f), sfLeft);
            }

            // 3. Title
            using (var bTitle = new SolidBrush(Color.FromArgb(245, 246, 250))) {
                g.DrawString(titleText, fTitle, bTitle, new RectangleF(16f, 34f, w - 32f, 22f), sfLeft);
            }

            // 4. Detected item box
            RectangleF box = new RectangleF(16f, 60f, w - 32f, 54f);
            using (var boxPath = InstallerForm.RoundedRectPublic(box, 8f))
            using (var boxBrush = new SolidBrush(Color.FromArgb(24, 27, 38))) {
                g.FillPath(boxBrush, boxPath);
            }
            using (var bItem = new SolidBrush(Color.FromArgb(205, 212, 226))) {
                int maxShow = Math.Min(2, items.Count);
                for (int i = 0; i < maxShow; i++) {
                    string label = "• " + items[i];
                    if (i == 1 && items.Count > 2) label += " (+" + (items.Count - 2) + ")";
                    g.DrawString(label, fItem, bItem, new RectangleF(24f, 68f + i * 20f, w - 48f, 18f), sfLeft);
                }
            }

            // 5. Action buttons (Primary: Delete/Kill, Secondary: Close)
            using (var pPath = InstallerForm.RoundedRectPublic(primaryRect, 8f))
            using (var pBrush = new SolidBrush(hoverBtn == 1 ? Color.FromArgb(239, 68, 68) : Color.FromArgb(215, 55, 62))) {
                g.FillPath(pBrush, pPath);
            }
            using (var sPath = InstallerForm.RoundedRectPublic(secondaryRect, 8f))
            using (var sBrush = new SolidBrush(hoverBtn == 2 ? Color.FromArgb(48, 52, 68) : Color.FromArgb(34, 37, 50))) {
                g.FillPath(sBrush, sPath);
            }
            using (var bBtn1 = new SolidBrush(Color.White))
            using (var bBtn2 = new SolidBrush(Color.FromArgb(200, 206, 220))) {
                g.DrawString(primaryBtnText, fBtn, bBtn1, primaryRect, sfCenter);
                g.DrawString(secondaryBtnText, fBtn, bBtn2, secondaryRect, sfCenter);
            }

            // 6. Edge-to-edge bottom accent bar
            using (var accent = new LinearGradientBrush(new RectangleF(0, h - 3.5f, w, 3.5f),
                Color.FromArgb(239, 68, 68), Color.FromArgb(245, 158, 11), 0f)) {
                g.FillRectangle(accent, 0, h - 3.5f, w, 3.5f);
            }
        }
    }

    class InstallerForm : Form {
        [DllImport("dwmapi.dll")]
        static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int attrValue, int attrSize);
        [DllImport("user32.dll")]
        static extern bool ReleaseCapture();
        [DllImport("user32.dll")]
        static extern IntPtr SendMessage(IntPtr hWnd, int msg, int wp, int lp);

        readonly AsapsFlowRenderer flowLogo;
        readonly GraphicsPath discordPath;
        readonly System.Windows.Forms.Timer animTimer;
        readonly Stopwatch clock = Stopwatch.StartNew();
        readonly CancellationTokenSource formCts = new CancellationTokenSource();
        readonly Font fBrand;
        readonly Font fTitle;
        readonly Font fStatus;
        readonly Font fDetail;
        readonly StringFormat sfLeft;

        struct SnowFlake {
            public float X, Y, R, Speed, Drift, Phase;
            public int Alpha;
            public bool Crystal;
        }
        readonly SnowFlake[] snow;

        class FallingGift {
            public float X, Y, Vx, Vy, Angle, VAngle;
            public bool Landed;
            public float LandTime;
            public int ColorIdx;
        }
        readonly List<FallingGift> fallingGifts = new List<FallingGift>();
        float lastAnimTime = 0f;
        float nextGiftSpawn = 0.5f;
        int nextGiftColor = 0;
        readonly Random giftRng = new Random(20261226);

        string statusText;
        string detailText = "";
        float progress = 0f;
        float displayProgress = 0f;
        bool indeterminate = true;

        bool isUpdate;
        string targetVersion;
        readonly bool previewMode;
        readonly bool liveDemo;
        readonly bool launchMode;

        public InstallerForm(bool isUpdate, string targetVersion, bool previewMode = false, bool liveDemo = false, bool launchMode = false) {
            this.isUpdate = isUpdate;
            this.targetVersion = targetVersion;
            this.previewMode = previewMode;
            this.liveDemo = liveDemo;
            this.launchMode = launchMode;

            fBrand = new Font("Segoe UI", 7.6f, FontStyle.Bold);
            fTitle = new Font("Segoe UI", 10.8f, FontStyle.Bold);
            fStatus = new Font("Segoe UI", 8.2f, FontStyle.Regular);
            fDetail = new Font("Segoe UI", 7.3f, FontStyle.Regular);
            sfLeft = new StringFormat { Alignment = StringAlignment.Near, LineAlignment = StringAlignment.Center, Trimming = StringTrimming.EllipsisCharacter, FormatFlags = StringFormatFlags.NoWrap };
            this.statusText = previewMode ? "Downloading..." : (launchMode ? "ASAPs Shield..." : (isUpdate ? ("Updating to " + targetVersion + "...") : "Starting setup..."));
            if (previewMode) {
                this.detailText = "248.4 MB / 713.8 MB · 35%";
                this.progress = 0.35f;
                this.displayProgress = 0.35f;
                this.indeterminate = false;
            } else if (launchMode) {
                this.detailText = "Scanning system & FiveM";
                this.progress = 0.28f;
                this.displayProgress = 0.0f;
                this.indeterminate = false;
            }

            Text = SETUP_TITLE;
            FormBorderStyle = FormBorderStyle.None;
            StartPosition = FormStartPosition.CenterScreen;
            ClientSize = new Size(300, 126);
            BackColor = Color.FromArgb(16, 18, 26);
            DoubleBuffered = true;
            ShowInTaskbar = true;
            if (liveDemo) TopMost = true;

            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }

            flowLogo = new AsapsFlowRenderer(44, 29,
                Color.FromArgb(255, 0x7D, 0xD3, 0xFC),
                Color.FromArgb(255, 0xA5, 0xB4, 0xFC),
                Color.White,
                Color.FromArgb(255, 16, 18, 26));
            discordPath = BuildDiscordVectorPath();
            var rng = new Random(20261225);
            snow = new SnowFlake[26];
            for (int i = 0; i < snow.Length; i++) {
                int layer = i % 3; // 0=far soft, 1=mid, 2=near crisp/crystal
                snow[i] = new SnowFlake {
                    X = (float)(rng.NextDouble() * 300.0),
                    Y = (float)(rng.NextDouble() * 116.0),
                    R = layer == 0 ? (0.65f + (float)(rng.NextDouble() * 0.45))
                      : (layer == 1 ? (1.0f + (float)(rng.NextDouble() * 0.5))
                      : (1.45f + (float)(rng.NextDouble() * 0.55))),
                    Speed = layer == 0 ? 7f : (layer == 1 ? 12f : 18f) + (float)(rng.NextDouble() * 3.5),
                    Drift = 2.8f + layer * 2.0f + (float)(rng.NextDouble() * 2.5),
                    Phase = (float)(rng.NextDouble() * Math.PI * 2.0),
                    Alpha = layer == 0 ? 55 : (layer == 1 ? 115 : 195),
                    Crystal = (layer == 2 && (i % 6 == 2))
                };
            }

            animTimer = new System.Windows.Forms.Timer { Interval = 16 };
            animTimer.Tick += (s, e) => {
                if (!indeterminate) {
                    float target = Math.Max(0f, Math.Min(1f, progress));
                    float diff = target - displayProgress;
                    if (Math.Abs(diff) < 0.0008f) {
                        displayProgress = target;
                    } else if (diff > 0f) {
                        // Smooth 60 FPS ease-out glide forward
                        displayProgress += Math.Max(0.0025f, diff * 0.12f);
                        if (displayProgress > target) displayProgress = target;
                    } else {
                        // Reset smoothly when starting a new phase (e.g. download -> install)
                        displayProgress += diff * 0.25f;
                    }
                    // Gentle organic creep during launch checks so bar feels continuously alive
                    if (launchMode && !isUpdate && progress < 0.90f && displayProgress >= progress - 0.02f) {
                        progress = Math.Min(0.90f, progress + 0.0018f);
                    }
                }
                Invalidate();
            };
            if (!previewMode) animTimer.Start();

            KeyPreview = true;
            KeyDown += (s, e) => { if (liveDemo && e.KeyCode == Keys.Escape) Close(); };
            DoubleClick += (s, e) => { if (liveDemo) Close(); };

            MouseDown += (s, e) => {
                if (e.Button == MouseButtons.Left) {
                    ReleaseCapture();
                    SendMessage(Handle, 0xA1, 0x2, 0);
                }
            };

            if (liveDemo) {
                Shown += async (s, e) => await RunLiveDemo();
            } else if (launchMode) {
                Shown += async (s, e) => await RunLaunchSequence();
            } else if (!previewMode) {
                Shown += async (s, e) => await RunInstall();
            }
        }

        async Task RunLaunchSequence() {
            bool blockedOrTampered = false;
            try {
                // 1. ASAPs Shield: Processes & FiveM
                SetUI("ASAPs Shield...", "Scanning system & FiveM", 0.22f, false);
                List<string> badProcs = null;
                List<string> badFiveM = null;
                await Task.Run(() => {
                    CleanupTempLauncher();
                    badProcs = FindSuspiciousProcesses();
                    badFiveM = FindSuspiciousFiveMFiles();
                });

                if (badProcs != null && badProcs.Count > 0) {
                    blockedOrTampered = true;
                    Hide();
                    using (var dlg = new ShieldAlertForm("ตรวจพบโปรแกรมช่วยเล่น / Executor", badProcs, "ปิดโปรแกรม", "ปิด")) {
                        if (dlg.ShowDialog() == DialogResult.Yes) {
                            KillProcessesByName(badProcs);
                            await Task.Delay(500);
                            if (await Task.Run(() => FindSuspiciousProcesses().Count > 0)) { Close(); return; }
                            blockedOrTampered = false;
                            Show();
                        } else {
                            Close();
                            return;
                        }
                    }
                }
                if (badFiveM != null && badFiveM.Count > 0) {
                    blockedOrTampered = true;
                    Hide();
                    using (var dlg = new ShieldAlertForm("ตรวจพบไฟล์ต้องสงสัยใน FiveM", badFiveM, "ลบไฟล์ทั้งหมด", "ปิด")) {
                        if (dlg.ShowDialog() == DialogResult.Yes) {
                            DeleteFilesSafe(badFiveM);
                            if (await Task.Run(() => FindSuspiciousFiveMFiles().Count > 0)) { Close(); return; }
                            blockedOrTampered = false;
                            Show();
                        } else {
                            Close();
                            return;
                        }
                    }
                }

                // 2. Check updates & Launcher self-update
                SetUI("Checking for updates...", "ASAPs Cloud", 0.52f, false);
                string localVer = File.Exists(VersionFile) ? File.ReadAllText(VersionFile).Trim() : "";
                string remoteVer = null, remoteLauncherVer = null, remoteSha256 = null;
                await Task.Run(() => FetchRemoteInfo(3500, out remoteVer, out remoteLauncherVer, out remoteSha256));

                if (!string.IsNullOrEmpty(remoteLauncherVer) &&
                    IsNewerVersion(remoteLauncherVer, LAUNCHER_VERSION)) {
                    SetUI("Updating ASAPs Launcher...", "v" + remoteLauncherVer, 0.70f, true);
                    bool swapped = await Task.Run(() => TryDownloadAndSwapLauncher());
                    if (swapped) {
                        Close();
                        return;
                    }
                }

                // 3. Verify file integrity (anti-injection)
                SetUI("Verifying integrity...", "ASAPs Shield · SHA-256", 0.78f, false);
                string integrityIssue = await Task.Run(() => VerifyInstallIntegrity(InstallDir));
                if (integrityIssue != null) {
                    blockedOrTampered = true;
                    Hide();
                    using (var dlg = new ShieldAlertForm("ตรวจพบไฟล์แอปถูกดัดแปลง", new List<string> { integrityIssue }, "ซ่อมแซมทันที", "ปิด")) {
                        if (dlg.ShowDialog() == DialogResult.Yes) {
                            Show();
                            this.isUpdate = true;
                            this.targetVersion = remoteVer ?? localVer;
                            await RunInstall(true);
                            return;
                        }
                    }
                    Close();
                    return;
                }

                // 4. Auto-update Discord Phoenix if a newer build or repatched package SHA-256 exists
                string localZipSha = File.Exists(PackageShaFile) ? File.ReadAllText(PackageShaFile).Trim() : "";
                bool verChanged = !string.IsNullOrEmpty(remoteVer) && !string.Equals(localVer, remoteVer, StringComparison.OrdinalIgnoreCase);
                bool shaChanged = !string.IsNullOrEmpty(remoteSha256) && !string.Equals(localZipSha, remoteSha256, StringComparison.OrdinalIgnoreCase);
                if (verChanged || shaChanged) {
                    this.isUpdate = true;
                    this.targetVersion = !string.IsNullOrEmpty(remoteVer) ? remoteVer : localVer;
                    await RunInstall(false);
                    return;
                }

                // 5. Launch Discord Phoenix smoothly
                SetUI("Starting " + APP_NAME + "...", string.IsNullOrEmpty(localVer) ? "Ready" : ("v" + localVer), 1.0f, false);
                LaunchApp();
                for (int w = 0; w < 30 && displayProgress < 0.992f; w++) {
                    await Task.Delay(25);
                }
                await Task.Delay(220);
                Close();
            } catch {
                if (!blockedOrTampered && File.Exists(ExePath)) {
                    try { LaunchApp(); } catch { }
                }
                Close();
            }
        }

        async Task RunLiveDemo() {
            while (!IsDisposed) {
                SetUI("Checking latest version...", "Esc / Double-click to close", 0f, true);
                await Task.Delay(1400);
                for (int i = 0; i <= 100; i += 4) {
                    if (IsDisposed) return;
                    double mb = 290.2 * i / 100.0;
                    double spd = 54.0 + Math.Sin(i * 0.25) * 8.5;
                    SetUI("Downloading...", string.Format("{0:F1} / 290.2 MB · {1}% · {2:F1} MB/s", mb, i, spd), i / 100f, false);
                    await Task.Delay(45);
                }
                SetUI("Verifying integrity...", "ASAPs Shield · SHA-256", 0f, true);
                await Task.Delay(1300);
                SetUI("Scanning for viruses...", "Windows Defender", 0f, true);
                await Task.Delay(1500);
                SetUI("Checking FiveM & system...", "ASAPs Shield · Clean", 0f, true);
                await Task.Delay(1300);
                for (int i = 0; i <= 100; i += 5) {
                    if (IsDisposed) return;
                    SetUI("Installing...", string.Format("{0}/120 · {1}%", (i * 120) / 100, i), i / 100f, false);
                    await Task.Delay(50);
                }
                SetUI("Starting Discord Phoenix...", "v2.0.102043 · ASAPs Shield", 1f, false);
                await Task.Delay(1800);
            }
        }

        public void SavePreviewPng(string outPath) {
            CreateControl();
            using (var bmp = new Bitmap(ClientSize.Width, ClientSize.Height)) {
                DrawToBitmap(bmp, new Rectangle(0, 0, bmp.Width, bmp.Height));
                bmp.Save(outPath, System.Drawing.Imaging.ImageFormat.Png);
            }
        }

        protected override void OnHandleCreated(EventArgs e) {
            base.OnHandleCreated(e);
            // Windows 11 native rounded corners + disable system 1px border
            int pref = 2; // DWMWCP_ROUND
            int noBorder = unchecked((int)0xFFFFFFFE); // DWMWA_COLOR_NONE
            try { DwmSetWindowAttribute(Handle, 33, ref pref, sizeof(int)); } catch { }
            try { DwmSetWindowAttribute(Handle, 34, ref noBorder, sizeof(int)); } catch { }
            // Fallback rounded region for Windows 10
            using (var rgnPath = RoundedRect(new RectangleF(0, 0, Width, Height), 12f)) {
                var old = Region;
                Region = new Region(rgnPath);
                if (old != null) old.Dispose();
            }
        }

        protected override void OnFormClosed(FormClosedEventArgs e) {
            try { formCts.Cancel(); } catch { }
            animTimer.Stop();
            animTimer.Dispose();
            flowLogo.Dispose();
            discordPath.Dispose();
            fBrand.Dispose();
            fTitle.Dispose();
            fStatus.Dispose();
            fDetail.Dispose();
            sfLeft.Dispose();
            if (Region != null) { Region.Dispose(); Region = null; }
            formCts.Dispose();
            base.OnFormClosed(e);
        }

        // Razor-sharp vector Discord Clyde mark (normalized to viewBox 0 0 127.14 96.36)
        static GraphicsPath BuildDiscordVectorPath() {
            var gp = new GraphicsPath(FillMode.Alternate);
            // Outer silhouette (cubic Bezier curves from official Clyde SVG)
            gp.StartFigure();
            gp.AddBezier(107.70f, 8.07f, 99.64f, 4.37f, 90.89f, 1.65f, 81.47f, 0.00f);
            gp.AddBezier(81.47f, 0.00f, 80.34f, 2.02f, 79.02f, 4.74f, 78.11f, 6.83f);
            gp.AddBezier(78.11f, 6.83f, 68.42f, 5.38f, 58.78f, 5.38f, 49.00f, 6.83f);
            gp.AddBezier(49.00f, 6.83f, 48.09f, 4.74f, 46.74f, 2.02f, 45.64f, 0.00f);
            gp.AddBezier(45.64f, 0.00f, 36.22f, 1.65f, 27.47f, 4.38f, 19.39f, 8.09f);
            gp.AddBezier(19.39f, 8.09f, 2.79f, 32.65f, -1.71f, 56.60f, 0.54f, 80.21f);
            gp.AddBezier(0.54f, 80.21f, 11.27f, 88.14f, 21.66f, 92.95f, 32.71f, 96.36f);
            gp.AddBezier(32.71f, 96.36f, 35.30f, 92.81f, 37.61f, 89.07f, 39.60f, 85.25f);
            gp.AddBezier(39.60f, 85.25f, 35.81f, 83.82f, 32.18f, 82.09f, 28.75f, 80.07f);
            gp.AddBezier(28.75f, 80.07f, 29.66f, 79.41f, 30.55f, 78.73f, 31.41f, 78.07f);
            gp.AddBezier(31.41f, 78.07f, 52.32f, 87.75f, 74.82f, 87.75f, 95.73f, 78.07f);
            gp.AddBezier(95.73f, 78.07f, 96.60f, 78.78f, 97.49f, 79.46f, 98.39f, 80.07f);
            gp.AddBezier(98.39f, 80.07f, 94.96f, 82.10f, 91.32f, 83.83f, 87.52f, 85.26f);
            gp.AddBezier(87.52f, 85.26f, 89.51f, 89.08f, 91.82f, 92.82f, 94.41f, 96.36f);
            gp.AddBezier(94.41f, 96.36f, 105.47f, 92.95f, 115.87f, 88.14f, 126.60f, 80.22f);
            gp.AddBezier(126.60f, 80.22f, 129.24f, 52.84f, 122.09f, 29.11f, 107.70f, 8.07f);
            gp.CloseFigure();
            // Left & right eyes (cut out cleanly via FillMode.Alternate)
            gp.AddEllipse(31.0f, 40.26f, 22.89f, 25.43f);
            gp.AddEllipse(73.25f, 40.26f, 22.87f, 25.43f);
            return gp;
        }

        internal static GraphicsPath BuildAsapsPathPublic() { return BuildAsapsPath(); }
        internal static GraphicsPath RoundedRectPublic(RectangleF r, float radius) { return RoundedRect(r, radius); }

        static GraphicsPath BuildSinglePoly(string d) {
            var gp = new GraphicsPath(FillMode.Winding);
            AddPoly(gp, d);
            return gp;
        }

        static GraphicsPath BuildAsapsPath() {
            var gp = new GraphicsPath(FillMode.Winding);
            AddPoly(gp, ASAPS_P1);
            AddPoly(gp, ASAPS_P2);
            AddPoly(gp, ASAPS_P3);
            return gp;
        }

        static void AddPoly(GraphicsPath gp, string d) {
            var tokens = d.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
            var pts = new List<PointF>();
            int i = 0;
            while (i < tokens.Length) {
                string t = tokens[i];
                if (t == "M" || t == "L") {
                    float x = float.Parse(tokens[i + 1], CultureInfo.InvariantCulture);
                    float y = float.Parse(tokens[i + 2], CultureInfo.InvariantCulture);
                    pts.Add(new PointF(x, y));
                    i += 3;
                } else {
                    i++;
                }
            }
            if (pts.Count >= 3) gp.AddPolygon(pts.ToArray());
        }

        static GraphicsPath RoundedRect(RectangleF r, float radius) {
            float d = radius * 2f;
            var gp = new GraphicsPath();
            gp.AddArc(r.X, r.Y, d, d, 180, 90);
            gp.AddArc(r.Right - d, r.Y, d, d, 270, 90);
            gp.AddArc(r.Right - d, r.Bottom - d, d, d, 0, 90);
            gp.AddArc(r.X, r.Bottom - d, d, d, 90, 90);
            gp.CloseFigure();
            return gp;
        }

        protected override void OnPaint(PaintEventArgs e) {
            var g = e.Graphics;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.TextRenderingHint = System.Drawing.Text.TextRenderingHint.ClearTypeGridFit;

            float t = (float)clock.Elapsed.TotalSeconds;
            int w = ClientSize.Width;
            int h = ClientSize.Height;

            // 1. Original deep dark background with subtle Discord Blurple ambient glow
            using (var bgBrush = new LinearGradientBrush(new Rectangle(0, 0, w, h),
                Color.FromArgb(20, 23, 33), Color.FromArgb(13, 15, 22), 135f)) {
                g.FillRectangle(bgBrush, 0, 0, w, h);
            }
            using (var glowPath = new GraphicsPath()) {
                glowPath.AddEllipse(-20f, 12f, 128f, 112f);
                using (var pgb = new PathGradientBrush(glowPath)) {
                    int glowAlpha = (int)(36 + 10 * Math.Sin(t * 2.2));
                    pgb.CenterColor = Color.FromArgb(glowAlpha, 88, 101, 242);
                    pgb.SurroundColors = new[] { Color.FromArgb(0, 88, 101, 242) };
                    g.FillPath(pgb, glowPath);
                }
            }

            // 1b. Multi-depth dreamy snowfall (soft glow halos + delicate 6-point crystals)
            float snowT = previewMode ? 1.4f : t;
            for (int i = 0; i < snow.Length; i++) {
                float sy = (snow[i].Y + snowT * snow[i].Speed) % (h - 8f);
                float sx = snow[i].X + (float)Math.Sin(snowT * 1.1 + snow[i].Phase) * snow[i].Drift;
                if (sx < -4f) sx += w + 8f;
                if (sx > w + 4f) sx -= w + 8f;
                float r = snow[i].R;
                if (snow[i].Crystal) {
                    using (var halo = new SolidBrush(Color.FromArgb(snow[i].Alpha / 4, 200, 232, 255))) {
                        g.FillEllipse(halo, sx - r * 1.7f, sy - r * 1.7f, r * 3.4f, r * 3.4f);
                    }
                    using (var cp = new Pen(Color.FromArgb(snow[i].Alpha, 245, 251, 255), 0.9f)) {
                        float arm = r * 1.35f;
                        g.DrawLine(cp, sx - arm, sy, sx + arm, sy);
                        g.DrawLine(cp, sx - arm * 0.5f, sy - arm * 0.86f, sx + arm * 0.5f, sy + arm * 0.86f);
                        g.DrawLine(cp, sx - arm * 0.5f, sy + arm * 0.86f, sx + arm * 0.5f, sy - arm * 0.86f);
                    }
                } else {
                    using (var halo = new SolidBrush(Color.FromArgb(snow[i].Alpha / 3, 210, 235, 255))) {
                        g.FillEllipse(halo, sx - r * 1.55f, sy - r * 1.55f, r * 3.1f, r * 3.1f);
                    }
                    using (var core = new SolidBrush(Color.FromArgb(snow[i].Alpha, 248, 252, 255))) {
                        g.FillEllipse(core, sx - r * 0.72f, sy - r * 0.72f, r * 1.44f, r * 1.44f);
                    }
                }
            }

            // 2. Top-left brand header: original real-time procedural ASAPs Infinity Flow logo + "ASAPs Installed"
            double flowPhase = previewMode ? 0.94 : ((t / 2.4) % 1.0);
            g.DrawImage(flowLogo.Render(flowPhase), 13f, 9.5f, 22f, 14.5f);

            using (var bBrand = new SolidBrush(Color.FromArgb(172, 180, 200))) {
                g.DrawString("ASAPs Installed", fBrand, bBrand, new RectangleF(40f, 8f, 180f, 16f), sfLeft);
            }

            // 3. Left-aligned, optically vertically centered Discord badge (44x44) + animated Santa hat
            float floatY = (float)(Math.Sin(t * 2.2) * 1.0);
            float badgeS = 44f;
            float badgeX = 18f, badgeY = 51f + floatY;
            using (var circleBrush = new LinearGradientBrush(
                new RectangleF(badgeX, badgeY, badgeS, badgeS),
                Color.FromArgb(45, 48, 60), Color.FromArgb(30, 32, 42), 135f)) {
                g.FillEllipse(circleBrush, badgeX, badgeY, badgeS, badgeS);
            }
            var dState = g.Save();
            float cScale = 0.224f;
            float cX = badgeX + (badgeS - 127.14f * cScale) / 2f;
            float cY = badgeY + (badgeS - 96.36f * cScale) / 2f + 0.5f;
            g.TranslateTransform(cX, cY);
            g.ScaleTransform(cScale, cScale);
            using (var cBrush = new SolidBrush(Color.White)) {
                g.FillPath(cBrush, discordPath);
            }
            g.Restore(dState);

            // 3b. Animated sleek Santa hat scaled harmoniously (0.86x) so it never crowds the top brand header
            float hatAnimT = previewMode ? 0.35f : t;
            float hatSway = (float)(Math.Sin(hatAnimT * 2.8) * 4.2);
            float hatBob = (float)(Math.Sin(hatAnimT * 2.8 - 0.5) * 0.7);
            float tipWagX = (float)(Math.Sin(hatAnimT * 3.8 - 0.9) * 1.3);
            float tipWagY = (float)(Math.Cos(hatAnimT * 3.8 - 0.9) * 1.5);

            var hatState = g.Save();
            g.TranslateTransform(badgeX + 14.0f, badgeY + 2.8f + hatBob);
            g.RotateTransform(-20f + hatSway);
            g.ScaleTransform(0.86f, 0.86f);

            // Soft contact shadow onto the badge
            using (var shBrush = new SolidBrush(Color.FromArgb(90, 0, 0, 0))) {
                g.FillEllipse(shBrush, -11.5f, 1.8f, 23.0f, 4.4f);
            }

            // Back folded tail of the Santa hat (wags gently with phase lag)
            float tipX = 15.6f + tipWagX;
            float tipY = -2.5f + tipWagY;
            using (var tailPath = new GraphicsPath()) {
                tailPath.AddBezier(2.0f, -13.2f, 9.5f, -13.5f + tipWagY * 0.4f, 14.5f + tipWagX * 0.6f, -8.5f + tipWagY * 0.7f, tipX, tipY);
                tailPath.AddBezier(tipX, tipY, 12.2f + tipWagX * 0.4f, -3.5f + tipWagY * 0.5f, 10.0f, -6.2f, 6.2f, -6.5f);
                tailPath.CloseFigure();
                using (var tb = new LinearGradientBrush(new RectangleF(1f, -15f, 18f, 16f),
                    Color.FromArgb(195, 28, 38), Color.FromArgb(132, 18, 26), 110f)) {
                    g.FillPath(tb, tailPath);
                }
            }

            // Main tapered cone crown of the Santa hat
            using (var crownPath = new GraphicsPath()) {
                crownPath.AddBezier(-10.2f, 0.8f, -8.8f, -8.8f, -3.0f, -14.2f, 3.6f, -13.4f);
                crownPath.AddBezier(3.6f, -13.4f, 6.2f, -13.0f, 9.2f, -8.2f, 9.8f, 0.8f);
                crownPath.CloseFigure();
                using (var cb = new LinearGradientBrush(new RectangleF(-11f, -15f, 22f, 17f),
                    Color.FromArgb(244, 63, 74), Color.FromArgb(182, 24, 36), 125f)) {
                    g.FillPath(cb, crownPath);
                }
                // Crisp subtle satin highlight along left slope
                using (var hiPen = new Pen(Color.FromArgb(80, 255, 215, 215), 1.3f)) {
                    hiPen.StartCap = LineCap.Round;
                    hiPen.EndCap = LineCap.Round;
                    g.DrawBezier(hiPen, -7.2f, -2.5f, -6.0f, -8.2f, -2.2f, -11.6f, 2.2f, -11.5f);
                }
            }

            // Smooth curved plush white fur cuff
            using (var cuffRect = RoundedRect(new RectangleF(-11.8f, -0.6f, 23.6f, 4.6f), 2.3f))
            using (var cuffBrush = new LinearGradientBrush(new RectangleF(-12f, -1f, 24f, 5.5f),
                Color.FromArgb(255, 255, 255), Color.FromArgb(218, 228, 240), 90f)) {
                g.FillPath(cuffBrush, cuffRect);
            }

            // Fluffy white pom-pom bobbing at the draped tip
            using (var pomBrush = new LinearGradientBrush(new RectangleF(tipX - 2.6f, tipY - 1.9f, 5.6f, 5.6f),
                Color.White, Color.FromArgb(212, 224, 238), 135f)) {
                g.FillEllipse(pomBrush, tipX - 2.6f, tipY - 1.9f, 5.4f, 5.4f);
            }
            g.Restore(hatState);

            // 4. Right side of left lockup: App info stack vertically centered 1:1 with the 44x44 badge
            float infoX = badgeX + badgeS + 12f;
            float infoW = w - infoX - 16f;
            using (var bTitle = new SolidBrush(Color.FromArgb(245, 246, 250))) {
                g.DrawString(APP_NAME, fTitle, bTitle, new RectangleF(infoX, 50f, infoW, 18f), sfLeft);
            }
            using (var bStatus = new SolidBrush(Color.FromArgb(182, 190, 208))) {
                g.DrawString(statusText, fStatus, bStatus, new RectangleF(infoX, 69f, infoW, 14f), sfLeft);
            }
            using (var bDetail = new SolidBrush(Color.FromArgb(124, 132, 154))) {
                g.DrawString(detailText, fDetail, bDetail, new RectangleF(infoX, 84f, infoW, 13f), sfLeft);
            }

            // 5. Bottom: Winter Village Horizon where the BRIGHT SNOW GROUND itself IS the progress bar (no blue bar)
            float sceneT = previewMode ? 0.45f : t;
            float dt = previewMode ? 0.016f : Math.Min(0.05f, Math.Max(0.001f, sceneT - lastAnimTime));
            lastAnimTime = sceneT;
            float barH = 6.5f;
            float barY = h - barH;

            // 5a. Subtle moonlit winter horizon mist & distant rolling pine hills
            using (var mistBrush = new LinearGradientBrush(new RectangleF(0f, h - 38f, w, 39f),
                Color.FromArgb(0, 56, 189, 248), Color.FromArgb(24, 147, 197, 253), 90f)) {
                mistBrush.WrapMode = WrapMode.TileFlipXY;
                g.FillRectangle(mistBrush, 0f, h - 36f, w, 36f);
            }
            using (var hillPath = new GraphicsPath()) {
                hillPath.AddLine(0f, h, 0f, barY - 10f);
                int hSteps = 24;
                for (int s = 1; s <= hSteps; s++) {
                    float px = w * s / (float)hSteps;
                    float u = px / w;
                    float flank = (float)Math.Pow(Math.Abs(u - 0.5) * 2.0, 1.8) * 7.5f;
                    float wave = (float)(Math.Sin(px * 0.036) * 2.5 + Math.Cos(px * 0.072) * 1.2);
                    hillPath.AddLine(px, barY - 4.5f - flank + wave, px, barY - 4.5f - flank + wave);
                }
                hillPath.AddLine(w, h, 0f, h);
                hillPath.CloseFigure();
                using (var hb = new SolidBrush(Color.FromArgb(19, 27, 46))) {
                    g.FillPath(hb, hillPath);
                }
            }
            float[] silX = new[] { 14f, 44f, 202f, 286f };
            float[] silSc = new[] { 0.54f, 0.44f, 0.46f, 0.58f };
            for (int i = 0; i < silX.Length; i++) {
                DrawSilhouettePine(g, silX[i], barY - 2f, silSc[i], Color.FromArgb(24, 34, 56));
            }

            // 5b. Full-width moonlit night snow track (unfilled progress background so village always sits on ground)
            int snowSteps = 32;
            using (var trackSnow = new GraphicsPath()) {
                trackSnow.AddLine(0f, h, 0f, barY + 0.5f);
                for (int s = 1; s <= snowSteps; s++) {
                    float px = w * s / (float)snowSteps;
                    float dy = (float)(Math.Sin(px * 0.065 + 1.1) * 1.1 - 0.3);
                    trackSnow.AddLine(px, barY + dy, px, barY + dy);
                }
                trackSnow.AddLine(w, h, 0f, h);
                trackSnow.CloseFigure();
                using (var tsb = new LinearGradientBrush(new RectangleF(0f, barY - 2f, w, barH + 3f),
                    Color.FromArgb(34, 46, 70), Color.FromArgb(22, 30, 48), 90f)) {
                    g.FillPath(tsb, trackSnow);
                }
            }

            // 5c. Right-side Christmas Village + Left Snowman
            DrawLampPost(g, w - 80f, barY + 1.2f, 0.66f, sceneT);
            DrawCottage(g, w - 53f, barY + 1.2f, 0.68f, sceneT);
            DrawChristmasTree(g, w - 19f, barY + 1.2f, 0.84f, sceneT);
            DrawSnowman(g, 16f, barY + 1.4f, 0.62f);

            Color[] boxBase = new[] {
                Color.FromArgb(220, 38, 52),
                Color.FromArgb(22, 163, 74),
                Color.FromArgb(37, 99, 235),
                Color.FromArgb(217, 119, 6)
            };
            Color[] boxDark = new[] {
                Color.FromArgb(153, 23, 35),
                Color.FromArgb(15, 112, 50),
                Color.FromArgb(24, 68, 175),
                Color.FromArgb(161, 82, 5)
            };
            Color[] ribCol = new[] {
                Color.FromArgb(253, 224, 71),
                Color.FromArgb(248, 113, 113),
                Color.FromArgb(248, 250, 252),
                Color.FromArgb(239, 68, 68)
            };
            DrawGiftBox(g, w - 29f, barY + 1.5f, 5.8f, 5.0f, boxBase[0], boxDark[0], ribCol[0]);
            DrawGiftBox(g, w - 10f, barY + 1.6f, 5.2f, 4.5f, boxBase[1], boxDark[1], ribCol[1]);

            // 5d. Santa & 2 Reindeer flying in a graceful arc + Bright Snow Progress Fill!
            float pDraw = previewMode ? progress : displayProgress;
            float sleighX;
            float snowStartX = 0f;
            float snowEndX = 0f;
            if (indeterminate) {
                float cycle = (sceneT * 0.26f) % 1.0f;
                sleighX = -38f + cycle * (w + 76f);
                snowStartX = Math.Max(0f, sleighX - 110f);
                snowEndX = Math.Max(snowStartX, Math.Min(w, sleighX + 18f));
            } else {
                snowEndX = w * Math.Max(0f, Math.Min(1f, pDraw));
                sleighX = Math.Max(24f, Math.Min(w - 36f, snowEndX));
            }
            float arcU = Math.Max(0f, Math.Min(1f, sleighX / w));
            float sleighY = barY - 4.5f - (float)(Math.Sin(arcU * Math.PI) * 3.2);

            // Spawn real-physics gifts from Santa's sack
            if (!previewMode && sleighX > 30f && sleighX < w - 45f && sceneT >= nextGiftSpawn) {
                nextGiftSpawn = sceneT + 1.45f;
                fallingGifts.Add(new FallingGift {
                    X = sleighX - 9f,
                    Y = sleighY - 8f,
                    Vx = -7f + (float)(giftRng.NextDouble() - 0.5) * 7f,
                    Vy = -20f - (float)giftRng.NextDouble() * 8f,
                    Angle = -14f + (float)giftRng.NextDouble() * 28f,
                    VAngle = (giftRng.Next(2) == 0 ? -1f : 1f) * (75f + (float)giftRng.NextDouble() * 60f),
                    Landed = false,
                    LandTime = 0f,
                    ColorIdx = (nextGiftColor++) % boxBase.Length
                });
                if (fallingGifts.Count > 8) fallingGifts.RemoveAt(0);
            }

            if (sleighX > -38f && sleighX < w + 38f) {
                DrawSantaAndReindeer(g, sleighX, sleighY, sceneT, 0.78f);
            }

            // 5e. Sparkling bright-white snow progress fill (clipped cleanly from snowStartX..snowEndX)
            if (snowEndX - snowStartX > 0.5f) {
                var snowClip = g.Save();
                g.SetClip(new RectangleF(snowStartX, barY - 4f, snowEndX - snowStartX, barH + 6f));
                using (var backFill = new GraphicsPath()) {
                    backFill.AddLine(0f, h, 0f, barY - 0.5f);
                    for (int s = 1; s <= snowSteps; s++) {
                        float px = w * s / (float)snowSteps;
                        float dy = (float)(Math.Sin(px * 0.065 + 1.1) * 1.1 - 0.5);
                        backFill.AddLine(px, barY + dy, px, barY + dy);
                    }
                    backFill.AddLine(w, h, 0f, h);
                    backFill.CloseFigure();
                    using (var bfb = new SolidBrush(Color.FromArgb(154, 198, 236))) {
                        g.FillPath(bfb, backFill);
                    }
                }
                using (var frontSnow = new GraphicsPath()) {
                    frontSnow.AddLine(0f, h, 0f, barY + 1.4f);
                    for (int s = 1; s <= snowSteps; s++) {
                        float px = w * s / (float)snowSteps;
                        float dy = (float)(Math.Sin(px * 0.085) * 1.0 + Math.Cos(px * 0.038) * 0.5);
                        frontSnow.AddLine(px, barY + 1.3f + dy, px, barY + 1.3f + dy);
                    }
                    frontSnow.AddLine(w, h, 0f, h);
                    frontSnow.CloseFigure();
                    using (var fsb = new LinearGradientBrush(
                        new RectangleF(0f, barY - 1f, w, barH + 2f),
                        Color.FromArgb(255, 255, 255), Color.FromArgb(192, 226, 252), 90f)) {
                        g.FillPath(fsb, frontSnow);
                    }
                }
                g.Restore(snowClip);
            }

            // Update & draw real-physics falling/landed gifts on top of the snow
            if (previewMode) {
                DrawGiftBox(g, 48f, barY + 2.4f, 5.8f, 5.0f, boxBase[2], boxDark[2], ribCol[2]);
                DrawGiftBox(g, 82f, barY + 2.2f, 5.8f, 5.0f, boxBase[3], boxDark[3], ribCol[3]);
            } else {
                for (int i = fallingGifts.Count - 1; i >= 0; i--) {
                    var gf = fallingGifts[i];
                    float surfY = barY + 2.3f + (float)(Math.Sin(gf.X * 0.085) * 0.9);
                    if (!gf.Landed) {
                        gf.Vy += 145f * dt;
                        gf.X += gf.Vx * dt;
                        gf.Y += gf.Vy * dt;
                        gf.Angle += gf.VAngle * dt;
                        if (gf.Y >= surfY) {
                            gf.Y = surfY;
                            if (Math.Abs(gf.Vy) > 20f) {
                                gf.Vy = -gf.Vy * 0.24f;
                                gf.Vx *= 0.35f;
                                gf.VAngle *= 0.25f;
                            } else {
                                gf.Vy = 0f;
                                gf.Vx = 0f;
                                gf.VAngle = 0f;
                                gf.Landed = true;
                                gf.LandTime = sceneT;
                            }
                        }
                    } else {
                        gf.Angle *= Math.Max(0f, 1f - 10f * dt);
                        if (sceneT - gf.LandTime > 6.5f) {
                            fallingGifts.RemoveAt(i);
                            continue;
                        }
                    }
                    var gs = g.Save();
                    g.TranslateTransform(gf.X, gf.Y - 2.5f);
                    g.RotateTransform(gf.Angle);
                    DrawGiftBox(g, 0f, 2.5f, 5.8f, 5.0f, boxBase[gf.ColorIdx], boxDark[gf.ColorIdx], ribCol[gf.ColorIdx]);
                    g.Restore(gs);
                }
            }
        }

        static void DrawSilhouettePine(Graphics g, float x, float baseY, float sc, Color col) {
            using (var b = new SolidBrush(col)) {
                g.FillPolygon(b, new[] {
                    new PointF(x, baseY - 24f * sc),
                    new PointF(x + 8f * sc, baseY - 11f * sc),
                    new PointF(x + 4.5f * sc, baseY - 11f * sc),
                    new PointF(x + 11f * sc, baseY),
                    new PointF(x - 11f * sc, baseY),
                    new PointF(x - 4.5f * sc, baseY - 11f * sc),
                    new PointF(x - 8f * sc, baseY - 11f * sc)
                });
            }
        }

        static void DrawCottage(Graphics g, float cx, float baseY, float sc, float t) {
            var st = g.Save();
            g.TranslateTransform(cx, baseY);
            g.ScaleTransform(sc, sc);

            // Warm glow spilled onto the snow
            using (var sp = new GraphicsPath()) {
                sp.AddEllipse(-28f, -5f, 56f, 12f);
                using (var pgb = new PathGradientBrush(sp)) {
                    pgb.CenterColor = Color.FromArgb(62, 251, 191, 36);
                    pgb.SurroundColors = new[] { Color.FromArgb(0, 251, 191, 36) };
                    g.FillPath(pgb, sp);
                }
            }

            // Chimney + drifting smoke puffs
            using (var chB = new SolidBrush(Color.FromArgb(87, 54, 40))) {
                g.FillRectangle(chB, 8.5f, -33f, 5.2f, 13f);
            }
            for (int i = 0; i < 3; i++) {
                float p = (t * 0.35f + i * 0.33f) % 1.0f;
                float sx = 11.2f + (float)Math.Sin(p * 4.5 + i) * 2.8f + p * 5.5f;
                float sy = -35f - p * 18f;
                float sr = 1.8f + p * 3.0f;
                int a = (int)(55 * (1f - p));
                using (var smB = new SolidBrush(Color.FromArgb(a, 203, 213, 225))) {
                    g.FillEllipse(smB, sx - sr, sy - sr, sr * 2f, sr * 2f);
                }
            }

            // Timber cabin body & gable
            using (var wallB = new LinearGradientBrush(new RectangleF(-18f, -36f, 36f, 36f),
                Color.FromArgb(91, 58, 41), Color.FromArgb(59, 35, 24), 90f)) {
                g.FillRectangle(wallB, -16f, -20f, 32f, 20f);
                g.FillPolygon(wallB, new[] {
                    new PointF(-18f, -20f),
                    new PointF(0f, -34f),
                    new PointF(18f, -20f)
                });
            }

            // Warm glowing windows
            float[] winX = new[] { -12.2f, 5.4f, -2.8f };
            float[] winY = new[] { -14.8f, -14.8f, -27.2f };
            float[] winW = new[] { 6.8f, 6.8f, 5.6f };
            float[] winH = new[] { 6.8f, 6.8f, 4.8f };
            for (int i = 0; i < 3; i++) {
                float wx = winX[i], wy = winY[i], ww = winW[i], wh = winH[i];
                using (var wg = new GraphicsPath()) {
                    wg.AddEllipse(wx - ww * 0.7f, wy - wh * 0.7f, ww * 2.4f, wh * 2.4f);
                    using (var pgb = new PathGradientBrush(wg)) {
                        pgb.CenterColor = Color.FromArgb(95, 253, 224, 71);
                        pgb.SurroundColors = new[] { Color.FromArgb(0, 253, 224, 71) };
                        g.FillPath(pgb, wg);
                    }
                }
                using (var wb = new SolidBrush(Color.FromArgb(253, 224, 71))) {
                    g.FillRectangle(wb, wx, wy, ww, wh);
                }
                using (var fp = new Pen(Color.FromArgb(74, 44, 29), 0.9f)) {
                    g.DrawRectangle(fp, wx, wy, ww, wh);
                    g.DrawLine(fp, wx + ww / 2f, wy, wx + ww / 2f, wy + wh);
                    g.DrawLine(fp, wx, wy + wh / 2f, wx + ww, wy + wh / 2f);
                }
            }

            // Door
            using (var doorB = new SolidBrush(Color.FromArgb(42, 24, 16))) {
                g.FillRectangle(doorB, -3.0f, -11f, 6.0f, 11f);
            }
            using (var knobB = new SolidBrush(Color.FromArgb(251, 191, 36))) {
                g.FillEllipse(knobB, 1.2f, -6.2f, 1.4f, 1.4f);
            }

            // Thick snow-covered roof
            using (var roofPen = new Pen(Color.White, 4.2f)) {
                roofPen.StartCap = LineCap.Round;
                roofPen.EndCap = LineCap.Round;
                roofPen.LineJoin = LineJoin.Round;
                g.DrawLines(roofPen, new[] { new PointF(-19.5f, -19.2f), new PointF(0f, -34.5f), new PointF(19.5f, -19.2f) });
            }
            using (var eavePen = new Pen(Color.FromArgb(191, 219, 254), 1.2f)) {
                g.DrawLines(eavePen, new[] { new PointF(-18.5f, -17.5f), new PointF(0f, -32.4f), new PointF(18.5f, -17.5f) });
            }

            g.Restore(st);
        }

        static void DrawLampPost(Graphics g, float x, float baseY, float sc, float t) {
            var st = g.Save();
            g.TranslateTransform(x, baseY);
            g.ScaleTransform(sc, sc);
            double pulse = 0.86 + 0.14 * Math.Sin(t * 2.5 + x * 0.05);
            using (var halo = new GraphicsPath()) {
                halo.AddEllipse(-18f, -44f, 36f, 36f);
                using (var pgb = new PathGradientBrush(halo)) {
                    pgb.CenterColor = Color.FromArgb((int)(105 * pulse), 253, 224, 71);
                    pgb.SurroundColors = new[] { Color.FromArgb(0, 251, 191, 36) };
                    g.FillPath(pgb, halo);
                }
            }
            using (var polePen = new Pen(Color.FromArgb(51, 65, 85), 1.8f)) {
                g.DrawLine(polePen, 0f, 0f, 0f, -24f);
            }
            using (var baseB = new SolidBrush(Color.FromArgb(71, 85, 105))) {
                g.FillRectangle(baseB, -2.8f, -2.4f, 5.6f, 2.4f);
                g.FillRectangle(baseB, -3.2f, -24.5f, 6.4f, 1.3f);
            }
            using (var glassB = new SolidBrush(Color.FromArgb(254, 240, 138))) {
                g.FillPolygon(glassB, new[] {
                    new PointF(-2.2f, -24.5f),
                    new PointF(-3.0f, -29.5f),
                    new PointF(3.0f, -29.5f),
                    new PointF(2.2f, -24.5f)
                });
            }
            using (var capB = new SolidBrush(Color.FromArgb(30, 41, 59))) {
                g.FillPolygon(capB, new[] {
                    new PointF(-4.0f, -29.5f),
                    new PointF(0f, -32.5f),
                    new PointF(4.0f, -29.5f)
                });
            }
            using (var snPen = new Pen(Color.White, 1.1f)) {
                g.DrawLines(snPen, new[] { new PointF(-3.0f, -30.0f), new PointF(0f, -32.4f), new PointF(3.0f, -30.0f) });
            }
            g.Restore(st);
        }

        static void DrawSnowman(Graphics g, float x, float baseY, float sc) {
            var st = g.Save();
            g.TranslateTransform(x, baseY);
            g.ScaleTransform(sc, sc);
            using (var wb = new SolidBrush(Color.FromArgb(248, 250, 252))) {
                g.FillEllipse(wb, -6.0f, -11.5f, 12.0f, 12.0f);
                g.FillEllipse(wb, -4.4f, -18.0f, 8.8f, 8.8f);
                g.FillEllipse(wb, -3.2f, -23.0f, 6.4f, 6.4f);
            }
            using (var rb = new SolidBrush(Color.FromArgb(239, 68, 68))) {
                g.FillRectangle(rb, -3.6f, -17.2f, 7.2f, 2.0f);
                g.FillRectangle(rb, 1.4f, -16.6f, 2.0f, 5.0f);
            }
            using (var eb = new SolidBrush(Color.FromArgb(15, 23, 42))) {
                g.FillEllipse(eb, -1.6f, -21.2f, 1.1f, 1.1f);
                g.FillEllipse(eb, 0.6f, -21.2f, 1.1f, 1.1f);
            }
            using (var nb = new SolidBrush(Color.FromArgb(249, 115, 22))) {
                g.FillPolygon(nb, new[] { new PointF(0.4f, -19.8f), new PointF(4.2f, -19.3f), new PointF(0.4f, -18.8f) });
            }
            using (var hb = new SolidBrush(Color.FromArgb(30, 41, 59))) {
                g.FillRectangle(hb, -4.0f, -23.2f, 8.0f, 1.3f);
                g.FillRectangle(hb, -2.5f, -27.4f, 5.0f, 4.4f);
            }
            using (var bandB = new SolidBrush(Color.FromArgb(239, 68, 68))) {
                g.FillRectangle(bandB, -2.5f, -24.2f, 5.0f, 1.0f);
            }
            g.Restore(st);
        }

        static void DrawChristmasTree(Graphics g, float cx, float baseY, float sc, float t) {
            var st = g.Save();
            g.TranslateTransform(cx, baseY);
            g.ScaleTransform(sc, sc);

            // Trunk
            using (var trunk = new SolidBrush(Color.FromArgb(110, 66, 38))) {
                g.FillRectangle(trunk, -2.2f, -5.2f, 4.4f, 5.5f);
            }

            // 4 layered evergreen tiers with snow-dusted tips
            float[] tierY = new[] { -4.5f, -11.5f, -18.0f, -23.8f };
            float[] tierW = new[] { 12.6f, 10.2f, 7.6f, 5.2f };
            float[] tierH = new[] { 9.5f, 8.8f, 8.0f, 7.2f };
            for (int i = 0; i < 4; i++) {
                float ty = tierY[i], tw = tierW[i], th = tierH[i];
                using (var tier = new GraphicsPath()) {
                    tier.AddPolygon(new[] {
                        new PointF(0f, ty - th),
                        new PointF(tw, ty),
                        new PointF(tw * 0.45f, ty - 0.8f),
                        new PointF(0f, ty + 0.5f),
                        new PointF(-tw * 0.45f, ty - 0.8f),
                        new PointF(-tw, ty)
                    });
                    using (var tb = new LinearGradientBrush(new RectangleF(-tw, ty - th, tw * 2f, th + 1f),
                        Color.FromArgb(34, 154, 82), Color.FromArgb(14, 76, 42), 90f)) {
                        g.FillPath(tb, tier);
                    }
                }
                using (var snowPen = new Pen(Color.FromArgb(215, 240, 249, 255), 1.2f)) {
                    snowPen.StartCap = LineCap.Round;
                    snowPen.EndCap = LineCap.Round;
                    g.DrawLine(snowPen, -tw + 1.0f, ty - 0.3f, -tw * 0.52f, ty - 1.2f);
                    g.DrawLine(snowPen, tw * 0.52f, ty - 1.2f, tw - 1.0f, ty - 0.3f);
                }
            }

            // Subtle golden garland arcs
            using (var garPen = new Pen(Color.FromArgb(105, 253, 224, 71), 0.9f)) {
                g.DrawBezier(garPen, -8.2f, -6.8f, -2.5f, -4.2f, 2.5f, -4.2f, 8.2f, -7.2f);
                g.DrawBezier(garPen, -6.2f, -13.6f, -2.0f, -11.4f, 2.0f, -11.4f, 6.2f, -14.0f);
            }

            // Tiny twinkling ornaments
            PointF[] orns = new[] {
                new PointF(-5.2f, -6.8f), new PointF(4.6f, -7.4f), new PointF(0.0f, -5.8f),
                new PointF(-3.6f, -13.2f), new PointF(3.5f, -14.0f),
                new PointF(-2.2f, -19.8f), new PointF(2.0f, -20.2f), new PointF(0.2f, -25.2f)
            };
            Color[] ornCols = new[] {
                Color.FromArgb(248, 113, 113), Color.FromArgb(253, 224, 71), Color.FromArgb(96, 165, 250),
                Color.FromArgb(253, 224, 71), Color.FromArgb(248, 113, 113),
                Color.FromArgb(96, 165, 250), Color.FromArgb(248, 113, 113), Color.FromArgb(253, 224, 71)
            };
            for (int i = 0; i < orns.Length; i++) {
                int a = (int)(175 + 80 * Math.Sin(t * 3.0 + i * 1.4));
                using (var ob = new SolidBrush(Color.FromArgb(a, ornCols[i]))) {
                    g.FillEllipse(ob, orns[i].X - 1.15f, orns[i].Y - 1.15f, 2.3f, 2.3f);
                }
            }

            // Radiant golden star topper
            float starY = -31.8f;
            using (var halo = new GraphicsPath()) {
                halo.AddEllipse(-7f, starY - 7f, 14f, 14f);
                using (var pgb = new PathGradientBrush(halo)) {
                    pgb.CenterColor = Color.FromArgb(145, 254, 240, 138);
                    pgb.SurroundColors = new[] { Color.FromArgb(0, 254, 240, 138) };
                    g.FillPath(pgb, halo);
                }
            }
            var starPts = new PointF[10];
            for (int i = 0; i < 10; i++) {
                double ang = -Math.PI / 2.0 + i * Math.PI / 5.0;
                float rad = (i % 2 == 0) ? 3.6f : 1.5f;
                starPts[i] = new PointF((float)(Math.Cos(ang) * rad), starY + (float)(Math.Sin(ang) * rad));
            }
            using (var starBrush = new SolidBrush(Color.FromArgb(254, 240, 138))) {
                g.FillPolygon(starBrush, starPts);
            }

            g.Restore(st);
        }

        static void DrawGiftBox(Graphics g, float cx, float baseY, float bw, float bh, Color bodyCol, Color darkCol, Color ribbonCol) {
            float x = cx - bw / 2f;
            float y = baseY - bh;
            using (var sh = new SolidBrush(Color.FromArgb(65, 15, 23, 42))) {
                g.FillEllipse(sh, x - 0.8f, baseY - 1.2f, bw + 1.6f, 2.2f);
            }
            using (var boxBrush = new LinearGradientBrush(new RectangleF(x, y, bw, bh), bodyCol, darkCol, 90f)) {
                g.FillRectangle(boxBrush, x, y + 1.4f, bw, bh - 1.4f);
            }
            using (var lidBrush = new SolidBrush(bodyCol)) {
                g.FillRectangle(lidBrush, x - 0.5f, y, bw + 1.0f, 2.0f);
            }
            using (var seam = new SolidBrush(Color.FromArgb(75, 0, 0, 0))) {
                g.FillRectangle(seam, x, y + 2.0f, bw, 0.7f);
            }
            using (var rb = new SolidBrush(ribbonCol)) {
                g.FillRectangle(rb, cx - 0.75f, y, 1.5f, bh);
                g.FillRectangle(rb, x, y + bh * 0.52f, bw, 1.1f);
            }
            using (var bowPen = new Pen(ribbonCol, 1.0f)) {
                g.DrawEllipse(bowPen, cx - 2.6f, y - 2.1f, 2.5f, 2.0f);
                g.DrawEllipse(bowPen, cx + 0.1f, y - 2.1f, 2.5f, 2.0f);
            }
        }

        static void DrawSingleReindeer(Graphics g, float rx, float ry, float trot, bool isRudolph) {
            using (var legPen = new Pen(Color.FromArgb(124, 72, 38), 1.2f)) {
                legPen.StartCap = LineCap.Round;
                legPen.EndCap = LineCap.Round;
                g.DrawLine(legPen, rx - 3.0f, ry + 2.0f, rx - 4.4f - trot * 1.9f, ry + 5.3f);
                g.DrawLine(legPen, rx - 1.4f, ry + 2.0f, rx - 0.8f + trot * 1.7f, ry + 5.3f);
                g.DrawLine(legPen, rx + 2.0f, ry + 2.0f, rx + 1.4f - trot * 1.7f, ry + 5.3f);
                g.DrawLine(legPen, rx + 3.4f, ry + 2.0f, rx + 4.8f + trot * 1.9f, ry + 5.3f);
            }
            using (var deerBrush = new LinearGradientBrush(new RectangleF(rx - 5f, ry - 2.5f, 11f, 6f),
                isRudolph ? Color.FromArgb(168, 102, 56) : Color.FromArgb(150, 90, 48), Color.FromArgb(112, 62, 30), 90f)) {
                g.FillEllipse(deerBrush, rx - 4.6f, ry - 2.0f, 9.4f, 5.0f);
            }
            using (var tailB = new SolidBrush(Color.FromArgb(241, 245, 249))) {
                g.FillEllipse(tailB, rx - 5.4f, ry - 1.4f, 1.9f, 1.5f);
            }
            using (var neckBrush = new SolidBrush(Color.FromArgb(156, 94, 50))) {
                g.FillPolygon(neckBrush, new[] {
                    new PointF(rx + 2.0f, ry - 0.4f),
                    new PointF(rx + 5.0f, ry - 5.6f),
                    new PointF(rx + 6.9f, ry - 4.8f),
                    new PointF(rx + 4.6f, ry + 0.8f)
                });
                g.FillEllipse(neckBrush, rx + 4.0f, ry - 7.2f, 5.0f, 3.4f);
            }
            using (var colPen = new Pen(isRudolph ? Color.FromArgb(239, 68, 68) : Color.FromArgb(34, 197, 94), 1.25f)) {
                g.DrawLine(colPen, rx + 3.2f, ry - 2.0f, rx + 5.8f, ry - 1.2f);
            }
            using (var antPen = new Pen(Color.FromArgb(214, 178, 128), 0.9f)) {
                antPen.StartCap = LineCap.Round;
                antPen.EndCap = LineCap.Round;
                g.DrawLine(antPen, rx + 5.2f, ry - 6.8f, rx + 3.8f, ry - 11.0f);
                g.DrawLine(antPen, rx + 4.4f, ry - 9.0f, rx + 5.9f, ry - 10.2f);
                g.DrawLine(antPen, rx + 6.2f, ry - 6.8f, rx + 5.9f, ry - 10.8f);
                g.DrawLine(antPen, rx + 6.0f, ry - 8.9f, rx + 7.5f, ry - 9.9f);
            }
            if (isRudolph) {
                float nx = rx + 9.0f, ny = ry - 5.4f;
                using (var noseHalo = new SolidBrush(Color.FromArgb(105, 239, 68, 68))) {
                    g.FillEllipse(noseHalo, nx - 2.6f, ny - 2.6f, 5.2f, 5.2f);
                }
                using (var noseB = new SolidBrush(Color.FromArgb(255, 72, 72))) {
                    g.FillEllipse(noseB, nx - 1.15f, ny - 1.15f, 2.3f, 2.3f);
                }
            }
        }

        static void DrawSantaAndReindeer(Graphics g, float x, float groundY, float t, float sc) {
            float bob = (float)(Math.Sin(t * 5.8) * 0.75);
            float trot1 = (float)Math.Sin(t * 10.5);
            float trot2 = (float)Math.Sin(t * 10.5 + 1.2);

            // Shimmering golden magic stardust trail behind Santa's sleigh
            for (int i = 0; i < 12; i++) {
                float u = i / 12.0f;
                float sx = x - 11f * sc - u * 36f;
                float sy = groundY - 3.5f * sc + bob * (1f - u) + (float)Math.Sin(i * 2.7) * 2.8f + (float)Math.Sin(t * 4.5 + i) * 1.2f;
                int a = (int)((1f - u) * (100 + 110 * Math.Max(0.0, Math.Sin(t * 6.0 + i * 0.9))));
                if (a <= 8) continue;
                float sz = 1.4f + (i % 2) * 0.7f;
                using (var sb = new SolidBrush(Color.FromArgb(a, 254, 240, 138))) {
                    g.FillEllipse(sb, sx - sz * 0.5f, sy - sz * 0.5f, sz, sz);
                }
            }

            var st = g.Save();
            g.TranslateTransform(x, groundY + bob);
            g.ScaleTransform(sc, sc);

            // Two reindeer: Dasher (back) + Rudolph (front lead)
            float r1x = 14.5f, r1y = -5.6f - trot1 * 0.45f;
            float r2x = 29.0f, r2y = -6.0f - trot2 * 0.45f;
            DrawSingleReindeer(g, r1x, r1y, trot1, false);
            DrawSingleReindeer(g, r2x, r2y, trot2, true);

            // Gold reins linking sleigh -> Dasher -> Rudolph
            using (var reinPen = new Pen(Color.FromArgb(185, 253, 224, 71), 0.8f)) {
                g.DrawBezier(reinPen, 1.5f, -9.0f, 6.2f, -5.6f, 11.2f, -5.8f, r1x + 4.5f, r1y - 1.8f);
                g.DrawBezier(reinPen, r1x + 4.5f, r1y - 1.8f, 22.0f, -6.2f, 26.0f, -6.2f, r2x + 4.5f, r2y - 1.8f);
                g.DrawLine(reinPen, 4.5f, -4.4f, r1x + 1.8f, r1y + 0.2f);
                g.DrawLine(reinPen, r1x + 1.8f, r1y + 0.2f, r2x + 1.8f, r2y + 0.2f);
            }

            // Sleigh gold runner
            using (var runPen = new Pen(Color.FromArgb(250, 204, 21), 1.4f)) {
                runPen.StartCap = LineCap.Round;
                runPen.EndCap = LineCap.Round;
                g.DrawLine(runPen, -13.2f, -0.7f, 5.6f, -0.7f);
                g.DrawArc(runPen, 3.0f, -5.4f, 5.5f, 4.7f, 0f, 90f);
            }
            using (var strutPen = new Pen(Color.FromArgb(217, 169, 25), 0.95f)) {
                g.DrawLine(strutPen, -9.2f, -0.9f, -9.2f, -3.5f);
                g.DrawLine(strutPen, 1.4f, -0.9f, 1.4f, -3.5f);
            }

            // Overflowing gift sack
            using (var sackBrush = new LinearGradientBrush(new RectangleF(-13f, -12.5f, 8f, 8f),
                Color.FromArgb(180, 114, 24), Color.FromArgb(120, 72, 12), 90f)) {
                g.FillEllipse(sackBrush, -12.6f, -11.6f, 7.8f, 7.4f);
            }
            using (var peek1 = new SolidBrush(Color.FromArgb(34, 197, 94)))
            using (var peek2 = new SolidBrush(Color.FromArgb(59, 130, 246))) {
                g.FillRectangle(peek1, -10.4f, -13.0f, 3.1f, 2.9f);
                g.FillRectangle(peek2, -7.2f, -12.4f, 2.5f, 2.4f);
            }

            // Santa
            using (var coatBrush = new SolidBrush(Color.FromArgb(220, 38, 38))) {
                g.FillEllipse(coatBrush, -5.6f, -11.0f, 7.6f, 7.4f);
            }
            using (var faceBrush = new SolidBrush(Color.FromArgb(254, 215, 170))) {
                g.FillEllipse(faceBrush, -3.8f, -15.4f, 4.8f, 4.8f);
            }
            using (var beardBrush = new SolidBrush(Color.White)) {
                g.FillEllipse(beardBrush, -2.2f, -12.2f, 4.2f, 3.2f);
            }
            using (var sHat = new GraphicsPath()) {
                sHat.AddPolygon(new[] {
                    new PointF(-4.2f, -14.6f),
                    new PointF(0.8f, -14.6f),
                    new PointF(-4.0f, -18.8f)
                });
                using (var hb = new SolidBrush(Color.FromArgb(239, 68, 68))) {
                    g.FillPath(hb, sHat);
                }
            }
            using (var trimBrush = new SolidBrush(Color.White)) {
                g.FillRectangle(trimBrush, -4.4f, -15.3f, 5.6f, 1.4f);
                g.FillEllipse(trimBrush, -5.4f, -19.6f, 2.3f, 2.3f);
            }

            // Sleigh crimson curved body
            using (var sleighPath = new GraphicsPath()) {
                sleighPath.AddLine(-13.0f, -7.6f, -10.3f, -3.1f);
                sleighPath.AddLine(-10.3f, -3.1f, 4.1f, -3.1f);
                sleighPath.AddBezier(4.1f, -3.1f, 7.3f, -3.1f, 8.0f, -6.8f, 5.3f, -8.6f);
                sleighPath.AddLine(5.3f, -8.6f, 1.2f, -6.4f);
                sleighPath.AddLine(1.2f, -6.4f, -13.0f, -7.6f);
                sleighPath.CloseFigure();
                using (var sb = new LinearGradientBrush(new RectangleF(-13.2f, -9.2f, 22f, 7f),
                    Color.FromArgb(239, 68, 68), Color.FromArgb(148, 22, 32), 90f)) {
                    g.FillPath(sb, sleighPath);
                }
            }
            using (var rimPen = new Pen(Color.FromArgb(253, 224, 71), 1.0f)) {
                g.DrawLine(rimPen, -12.4f, -7.4f, 1.2f, -6.3f);
                g.DrawLine(rimPen, 1.2f, -6.3f, 5.1f, -8.4f);
            }

            g.Restore(st);
        }

        void SetUI(string status, string detail, float? pct, bool isIndet) {
            if (IsDisposed || Disposing || !IsHandleCreated) return;
            if (InvokeRequired) {
                try {
                    BeginInvoke((Action)(() => SetUI(status, detail, pct, isIndet)));
                } catch (ObjectDisposedException) {
                } catch (InvalidOperationException) {
                }
                return;
            }
            if (status != null) statusText = status;
            if (detail != null) detailText = detail;
            indeterminate = isIndet;
            if (pct.HasValue) progress = pct.Value;
        }

        static void KillInDir(string processName, string dir) {
            string dirPrefix = dir.TrimEnd('\\') + "\\";
            Process[] procs = null;
            try {
                procs = Process.GetProcessesByName(processName);
                for (int i = 0; i < procs.Length; i++) {
                    try {
                        if (procs[i].MainModule != null && procs[i].MainModule.FileName.StartsWith(dirPrefix, StringComparison.OrdinalIgnoreCase)) {
                            procs[i].Kill();
                            procs[i].WaitForExit(3000);
                        }
                    } catch { }
                }
            } catch { }
            finally {
                if (procs != null) {
                    for (int i = 0; i < procs.Length; i++) { try { procs[i].Dispose(); } catch { } }
                }
            }
        }

        internal static bool PatchTrayGuidDynamic(string exePath) {
            byte[] data = File.ReadAllBytes(exePath);
            bool modified = false;

            // 1. Patch Tray IconGuid (0x80 -> 0x81) so Windows registers a 2nd independent tray icon
            byte[] d1 = new byte[] { 0x80, 0x07, 0xAB, 0x38 };
            byte[] d4 = new byte[] { 0x17, 0x14, 0x31, 0xF0, 0xD2, 0x32, 0xCE, 0xBF };
            for (int i = 0; i <= data.Length - 24; i++) {
                if (data[i] == d1[0] && data[i + 1] == d1[1] && data[i + 2] == d1[2] && data[i + 3] == d1[3]) {
                    for (int k = 4; k <= 24 && i + k + 8 <= data.Length; k++) {
                        bool ok = true;
                        for (int j = 0; j < 8; j++) {
                            if (data[i + k + j] != d4[j]) { ok = false; break; }
                        }
                        if (ok) {
                            data[i] = 0x81;
                            modified = true;
                            goto PatchTooltip;
                        }
                    }
                }
            }

        PatchTooltip:
            // 2. Patch Tray Tooltip ("Discord Phoenix" -> "DiscordPhoenix2", exact 15 bytes)
            byte[] tipNeedle = System.Text.Encoding.ASCII.GetBytes("Discord Phoenixno tray icon is registered");
            byte[] tipReplace = System.Text.Encoding.ASCII.GetBytes("DiscordPhoenix2");
            for (int i = 0; i <= data.Length - tipNeedle.Length; i++) {
                if (data[i] == tipNeedle[0] && data[i + 1] == tipNeedle[1] && data[i + 15] == tipNeedle[15]) {
                    bool ok = true;
                    for (int j = 2; j < tipNeedle.Length; j++) {
                        if (data[i + j] != tipNeedle[j]) { ok = false; break; }
                    }
                    if (ok) {
                        Array.Copy(tipReplace, 0, data, i, tipReplace.Length);
                        modified = true;
                        break;
                    }
                }
            }

            // 3. Patch Windows Taskbar AppUserModelID so Instance 2 gets its own separate Taskbar icon (exact 50 bytes)
            byte[] aumidNeedle = System.Text.Encoding.ASCII.GetBytes("com.squirrel.DiscordDevelopment.DiscordDevelopment");
            byte[] aumidReplace = System.Text.Encoding.ASCII.GetBytes("com.squirrel.DiscordDevelopment.DiscordDevelopmen2");
            for (int i = 0; i <= data.Length - aumidNeedle.Length; i++) {
                if (data[i] == aumidNeedle[0] && data[i + 13] == aumidNeedle[13] && data[i + 49] == aumidNeedle[49]) {
                    bool ok = true;
                    for (int j = 1; j < aumidNeedle.Length; j++) {
                        if (data[i + j] != aumidNeedle[j]) { ok = false; break; }
                    }
                    if (ok) {
                        Array.Copy(aumidReplace, 0, data, i, aumidReplace.Length);
                        modified = true;
                        break;
                    }
                }
            }

            if (modified) {
                File.WriteAllBytes(exePath, data);
            }
            return modified;
        }

        async Task RunInstall(bool isRepair = false) {
            CancellationToken ct = formCts.Token;
            string tempZip = Path.Combine(Path.GetTempPath(), "discord-phoenix-setup-" + Guid.NewGuid().ToString("N") + ".zip");
            string installDir = InstallDir;
            string stagingDir = installDir + "_staging_" + Guid.NewGuid().ToString("N");
            string launcherPath = Path.Combine(installDir, "Launcher.exe");
            bool dirModified = false;

            try {
                SetUI(isUpdate ? "Checking for updates..." : "Checking latest version...", "", 0f, true);
                string remoteVer = null, remoteLVer = null, expectedSha256 = null;
                await Task.Run(() => FetchRemoteInfo(6000, out remoteVer, out remoteLVer, out expectedSha256), ct);
                if (string.IsNullOrEmpty(expectedSha256)) {
                    await Task.Run(() => FetchRemoteInfo(10000, out remoteVer, out remoteLVer, out expectedSha256), ct);
                }
                if (string.IsNullOrEmpty(expectedSha256)) {
                    throw new Exception("ASAPs Shield: ไม่สามารถดึงข้อมูล SHA-256 เพื่อตรวจสอบความปลอดภัยของไฟล์ได้");
                }
                ct.ThrowIfCancellationRequested();

                string ver = !string.IsNullOrEmpty(remoteVer) ? remoteVer : (targetVersion ?? "latest");
                string downloadUrl = !string.IsNullOrEmpty(remoteVer)
                    ? ("https://github.com/ASAPs-APP/discord-phoenix/releases/download/v" + remoteVer + "/discord-phoenix.zip")
                    : DOWNLOAD_URL;

                SetUI(isUpdate ? "Downloading update..." : "Downloading...", "Connecting...", 0f, true);
                await Task.Run(() => DownloadFile(downloadUrl, tempZip, ct), ct);
                ct.ThrowIfCancellationRequested();

                // ASAPs Shield: Mandatory SHA-256 verification
                SetUI("Verifying file integrity...", "SHA-256 check", 0f, true);
                string actualSha = await Task.Run(() => ComputeSha256(tempZip), ct);
                if (!string.Equals(actualSha, expectedSha256, StringComparison.OrdinalIgnoreCase)) {
                    throw new Exception("ASAPs Shield: ค่า SHA-256 ของไฟล์ไม่ตรงกัน (ไฟล์อาจถูกดัดแปลงระหว่างดาวน์โหลด)");
                }
                ct.ThrowIfCancellationRequested();

                // ASAPs Shield: Real Windows Defender virus scan
                SetUI("Scanning for viruses...", "Windows Defender", 0f, true);
                string threat = await Task.Run(() => ScanWithWindowsDefender(tempZip), ct);
                if (threat != null) {
                    throw new Exception("ASAPs Shield: " + threat);
                }
                ct.ThrowIfCancellationRequested();

                // Extract & patch into sibling staging directory first so failed extraction never breaks existing install
                SetUI(isUpdate ? "Installing update..." : "Installing...", "Extracting files...", 0f, false);
                await Task.Run(() => {
                    Directory.CreateDirectory(stagingDir);
                    ExtractZipWithProgress(tempZip, stagingDir, ct);
                    ct.ThrowIfCancellationRequested();
                    if (IS_SECOND) {
                        string exeOld = Path.Combine(stagingDir, "DiscordDevelopment.exe");
                        string exeNew = Path.Combine(stagingDir, "DiscordDevelopment2.exe");
                        if (!File.Exists(exeOld)) {
                            throw new Exception("ไม่พบไฟล์ DiscordDevelopment.exe ในแพ็กเกจติดตั้ง");
                        }
                        if (File.Exists(exeNew)) File.Delete(exeNew);
                        File.Move(exeOld, exeNew);
                        PatchTrayGuidDynamic(exeNew);
                    }
                }, ct);
                ct.ThrowIfCancellationRequested();

                SetUI("Preparing installation...", "", 0.95f, true);
                await Task.Run(() => {
                    KillAllInDir(installDir);
                    Directory.CreateDirectory(installDir);
                    if (IS_SECOND) {
                        Directory.CreateDirectory(DataDirLocal);
                        Directory.CreateDirectory(DataDirRoaming);
                    }
                    dirModified = true;
                    foreach (var dir in Directory.GetDirectories(installDir)) {
                        Directory.Delete(dir, true);
                    }
                    foreach (var file in Directory.GetFiles(installDir)) {
                        if (string.Equals(Path.GetFileName(file), "Launcher.exe", StringComparison.OrdinalIgnoreCase)) continue;
                        File.Delete(file);
                    }
                    foreach (var dir in Directory.GetDirectories(stagingDir)) {
                        string dest = Path.Combine(installDir, Path.GetFileName(dir));
                        Directory.Move(dir, dest);
                    }
                    foreach (var file in Directory.GetFiles(stagingDir)) {
                        string dest = Path.Combine(installDir, Path.GetFileName(file));
                        if (File.Exists(dest)) File.Delete(dest);
                        File.Move(file, dest);
                    }
                    File.WriteAllText(VersionFile, ver);
                    if (!string.IsNullOrEmpty(actualSha)) {
                        File.WriteAllText(PackageShaFile, actualSha.ToLowerInvariant());
                    }
                    WriteInstallIntegrityManifest(installDir);

                    string selfPath = Application.ExecutablePath;
                    if (!string.Equals(Path.GetFullPath(selfPath), Path.GetFullPath(launcherPath), StringComparison.OrdinalIgnoreCase)) {
                        File.Copy(selfPath, launcherPath, true);
                    }
                }, ct);

                SetUI("Creating shortcuts...", "Desktop & Start Menu", 1f, false);
                string icoPath = Path.Combine(installDir, "app.ico");
                string desktop = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
                string programs = Environment.GetFolderPath(Environment.SpecialFolder.Programs);
                await Task.Run(() => {
                    CreateShortcut(Path.Combine(desktop, APP_NAME + ".lnk"), launcherPath, "--launch", installDir, icoPath);
                    CreateShortcut(Path.Combine(programs, APP_NAME + ".lnk"), launcherPath, "--launch", installDir, icoPath);
                    RegisterUninstallEntry(installDir, launcherPath, icoPath, ver);
                    RegisterStartupEntry(launcherPath);
                }, ct);

                SetUI("Starting " + APP_NAME + "...", "v" + ver, 1f, false);
                LaunchApp();
                await Task.Delay(900);
                Close();
            } catch (OperationCanceledException) {
                if (!IsDisposed && !Disposing) Close();
            } catch (Exception ex) {
                if (isUpdate && !isRepair && !dirModified && File.Exists(ExePath)) {
                    LaunchApp();
                } else if (!IsDisposed && !Disposing) {
                    MessageBox.Show("Installation failed:\n" + ex.Message, SETUP_TITLE, MessageBoxButtons.OK, MessageBoxIcon.Error);
                }
                if (!IsDisposed && !Disposing) Close();
            } finally {
                try { if (File.Exists(tempZip)) File.Delete(tempZip); } catch { }
                try { if (Directory.Exists(stagingDir)) Directory.Delete(stagingDir, true); } catch { }
            }
        }

        static bool IsTrustedDownloadUrl(string rawUrl) {
            Uri uri;
            if (!Uri.TryCreate(rawUrl, UriKind.Absolute, out uri)) return false;
            if (!string.Equals(uri.Scheme, Uri.UriSchemeHttps, StringComparison.OrdinalIgnoreCase)) return false;
            string host = (uri.Host ?? "").ToLowerInvariant();
            return host == "github.com"
                || host.EndsWith(".github.com")
                || host == "githubusercontent.com"
                || host.EndsWith(".githubusercontent.com");
        }

        void DownloadFile(string url, string dest, CancellationToken ct) {
            if (!IsTrustedDownloadUrl(url)) {
                throw new Exception("Blocked untrusted download URL: " + url);
            }
            // 1. Resolve final CDN URL & file size (supports HTTP Range)
            string finalUrl = url;
            long total = -1;
            bool supportsRanges = false;
            try {
                var head = (HttpWebRequest)WebRequest.Create(url);
                head.Method = "HEAD";
                head.UserAgent = "DiscordPhoenixSetup/7.4";
                head.Timeout = 20000;
                head.AllowAutoRedirect = true;
                using (var resp = (HttpWebResponse)head.GetResponse()) {
                    finalUrl = resp.ResponseUri.AbsoluteUri;
                    total = resp.ContentLength;
                    string ar = resp.Headers["Accept-Ranges"];
                    supportsRanges = total > 4 * 1024 * 1024 && !string.Equals(ar, "none", StringComparison.OrdinalIgnoreCase);
                }
            } catch {
                supportsRanges = false;
            }

            ct.ThrowIfCancellationRequested();
            if (!supportsRanges || total <= 0) {
                DownloadSingleStream(url, dest, ct);
                return;
            }

            // 2. Pre-allocate destination file & download via 12 dynamic work-stealing 4MB chunks (zero slow-tail!)
            const int WORKERS = 12;
            const long SEGMENT_SIZE = 4L * 1024 * 1024;
            int totalSegments = (int)((total + SEGMENT_SIZE - 1) / SEGMENT_SIZE);
            int workerCount = Math.Min(WORKERS, totalSegments);
            using (var fs = new FileStream(dest, FileMode.Create, FileAccess.Write, FileShare.ReadWrite)) {
                fs.SetLength(total);
            }

            long downloaded = 0;
            int nextSegment = -1;
            int fallbackSingle = 0;
            var swTotal = Stopwatch.StartNew();
            var lastUiTick = Stopwatch.StartNew();
            object uiLock = new object();
            double totalMb = total / (1024.0 * 1024.0);

            var tasks = new Task[workerCount];
            using (var rangeCts = CancellationTokenSource.CreateLinkedTokenSource(ct)) {
                CancellationToken rct = rangeCts.Token;
                for (int wIdx = 0; wIdx < workerCount; wIdx++) {
                    tasks[wIdx] = Task.Run(() => {
                        byte[] buf = new byte[524288];
                        using (var fs = new FileStream(dest, FileMode.Open, FileAccess.Write, FileShare.ReadWrite, 524288)) {
                            while (true) {
                                rct.ThrowIfCancellationRequested();
                                int seg = Interlocked.Increment(ref nextSegment);
                                if (seg >= totalSegments) break;

                                long start = seg * SEGMENT_SIZE;
                                long end = Math.Min(total - 1, start + SEGMENT_SIZE - 1);
                                long cursor = start;
                                int attempts = 0;
                                string chunkUrl = finalUrl;

                                while (cursor <= end) {
                                    rct.ThrowIfCancellationRequested();
                                    try {
                                        var req = (HttpWebRequest)WebRequest.Create(chunkUrl);
                                        req.UserAgent = "DiscordPhoenixSetup/9.0";
                                        req.Proxy = null;
                                        req.Timeout = 25000;
                                        req.ReadWriteTimeout = 45000;
                                        req.AllowAutoRedirect = true;
                                        req.AddRange(cursor, end);

                                        using (var resp = (HttpWebResponse)req.GetResponse()) {
                                            if (resp.StatusCode != HttpStatusCode.PartialContent) {
                                                Interlocked.Exchange(ref fallbackSingle, 1);
                                                try { rangeCts.Cancel(); } catch { }
                                                return;
                                            }
                                            using (var stream = resp.GetResponseStream()) {
                                                fs.Seek(cursor, SeekOrigin.Begin);
                                                int n;
                                                while ((n = stream.Read(buf, 0, buf.Length)) > 0) {
                                                    rct.ThrowIfCancellationRequested();
                                                    long remain = end - cursor + 1;
                                                    int toWrite = n > remain ? (int)remain : n;
                                                    fs.Write(buf, 0, toWrite);
                                                    cursor += toWrite;
                                                    long curTotal = Interlocked.Add(ref downloaded, toWrite);

                                                    bool shouldUpdate = false;
                                                    lock (uiLock) {
                                                        if (lastUiTick.ElapsedMilliseconds >= 120 || curTotal >= total) {
                                                            lastUiTick.Restart();
                                                            shouldUpdate = true;
                                                        }
                                                    }
                                                    if (shouldUpdate) {
                                                        double mb = curTotal / (1024.0 * 1024.0);
                                                        double secs = Math.Max(0.1, swTotal.Elapsed.TotalSeconds);
                                                        double speed = mb / secs;
                                                        float p = (float)curTotal / total;
                                                        int pct = (int)(p * 100f);
                                                        SetUI(null, string.Format("{0:F1} / {1:F1} MB · {2}% · {3:F1} MB/s", mb, totalMb, pct, speed), p, false);
                                                    }
                                                    if (cursor > end) break;
                                                }
                                            }
                                        }

                                        if (cursor <= end) {
                                            attempts++;
                                            if (attempts >= 6) throw new IOException("Server closed connection repeatedly before completing range.");
                                            chunkUrl = url;
                                            if (rct.WaitHandle.WaitOne(300 * attempts)) rct.ThrowIfCancellationRequested();
                                        }
                                    } catch (OperationCanceledException) {
                                        throw;
                                    } catch {
                                        if (rct.IsCancellationRequested) return;
                                        attempts++;
                                        if (attempts >= 6) throw;
                                        chunkUrl = url;
                                        if (rct.WaitHandle.WaitOne(400 * attempts)) rct.ThrowIfCancellationRequested();
                                    }
                                }
                            }
                        }
                    }, rct);
                }

                try {
                    Task.WaitAll(tasks);
                } catch (AggregateException ae) {
                    if (Volatile.Read(ref fallbackSingle) == 1 && !ct.IsCancellationRequested) {
                        DownloadSingleStream(url, dest, ct);
                        return;
                    }
                    ct.ThrowIfCancellationRequested();
                    throw ae.Flatten().InnerException ?? ae;
                }
            }

            if (Volatile.Read(ref fallbackSingle) == 1) {
                ct.ThrowIfCancellationRequested();
                DownloadSingleStream(url, dest, ct);
            }
        }

        void DownloadSingleStream(string url, string dest, CancellationToken ct) {
            var req = (HttpWebRequest)WebRequest.Create(url);
            req.UserAgent = "DiscordPhoenixSetup/7.4";
            req.Timeout = 30000;
            req.ReadWriteTimeout = 60000;
            req.AllowAutoRedirect = true;
            using (var resp = (HttpWebResponse)req.GetResponse())
            using (var stream = resp.GetResponseStream())
            using (var fs = new FileStream(dest, FileMode.Create, FileAccess.Write, FileShare.None, 262144)) {
                long total = resp.ContentLength;
                byte[] buf = new byte[262144];
                long readTotal = 0;
                int n;
                var swTotal = Stopwatch.StartNew();
                var sw = Stopwatch.StartNew();
                while ((n = stream.Read(buf, 0, buf.Length)) > 0) {
                    ct.ThrowIfCancellationRequested();
                    fs.Write(buf, 0, n);
                    readTotal += n;
                    if (sw.ElapsedMilliseconds >= 120 || readTotal == total) {
                        sw.Restart();
                        double mb = readTotal / (1024.0 * 1024.0);
                        double speed = mb / Math.Max(0.1, swTotal.Elapsed.TotalSeconds);
                        if (total > 0) {
                            double totalMb = total / (1024.0 * 1024.0);
                            float p = (float)readTotal / total;
                            int pct = (int)(p * 100f);
                            SetUI(null, string.Format("{0:F1} / {1:F1} MB · {2}% · {3:F1} MB/s", mb, totalMb, pct, speed), p, false);
                        } else {
                            SetUI(null, string.Format("{0:F1} MB · {1:F1} MB/s", mb, speed), null, true);
                        }
                    }
                }
            }
        }

        void ExtractZipWithProgress(string zipPath, string destDir, CancellationToken ct) {
            string fullDest = Path.GetFullPath(destDir).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar)
                              + Path.DirectorySeparatorChar;
            using (var archive = ZipFile.OpenRead(zipPath)) {
                int total = archive.Entries.Count;
                int done = 0;
                var uiSw = Stopwatch.StartNew();
                foreach (var entry in archive.Entries) {
                    ct.ThrowIfCancellationRequested();
                    string target = Path.GetFullPath(Path.Combine(fullDest, entry.FullName));
                    if (!target.StartsWith(fullDest, StringComparison.OrdinalIgnoreCase)) {
                        throw new InvalidDataException("พบพาธไฟล์ที่ไม่ปลอดภัยในแพ็กเกจ (Zip Slip): " + entry.FullName);
                    }
                    string dir = Path.GetDirectoryName(target);
                    if (!string.IsNullOrEmpty(dir)) Directory.CreateDirectory(dir);
                    if (!string.IsNullOrEmpty(entry.Name)) {
                        entry.ExtractToFile(target, true);
                    }
                    done++;
                    if (uiSw.ElapsedMilliseconds >= 80 || done == total) {
                        uiSw.Restart();
                        float p = total > 0 ? (float)done / total : 1f;
                        SetUI(null, string.Format("{0}/{1} · {2}%", done, total, (int)(p * 100f)), p, false);
                    }
                }
            }
        }

        static void CreateShortcut(string lnkPath, string targetPath, string args, string workDir, string iconPath) {
            Type t = Type.GetTypeFromProgID("WScript.Shell");
            dynamic shell = Activator.CreateInstance(t);
            dynamic sc = shell.CreateShortcut(lnkPath);
            sc.TargetPath = targetPath;
            if (!string.IsNullOrEmpty(args)) sc.Arguments = args;
            sc.WorkingDirectory = workDir;
            if (File.Exists(iconPath)) sc.IconLocation = iconPath + ",0";
            sc.Save();
        }
    }
}
