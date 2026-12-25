// Shared ASAPs Infinity Flow Splash & Smooth Nav Transition
(function () {
  const PIECE_DS = [
    "M 201.2 30.4 L 188.2 22.4 L 186.2 21.9 L 181.2 19.2 L 171.0 15.1 L 165.5 13.9 L 164.2 13.1 L 161.0 12.3 L 157.2 12.0 L 154.5 11.0 L 151.5 11.0 L 148.8 10.0 L 142.5 10.0 L 140.8 9.3 L 127.2 9.3 L 125.0 10.0 L 117.0 10.3 L 115.5 11.0 L 111.5 11.3 L 110.2 11.9 L 107.0 12.0 L 105.2 12.9 L 103.0 13.1 L 101.5 13.9 L 95.8 15.3 L 87.5 18.9 L 83.5 20.1 L 73.5 25.1 L 59.2 34.4 L 56.8 36.7 L 54.2 38.3 L 43.1 49.3 L 36.3 57.2 L 28.4 68.2 L 26.9 71.5 L 24.2 75.5 L 19.1 85.8 L 17.1 91.0 L 15.9 95.5 L 15.1 96.8 L 14.9 98.5 L 14.3 99.8 L 14.0 102.2 L 13.1 104.0 L 13.0 106.2 L 12.3 107.8 L 12.0 111.2 L 11.0 114.5 L 11.0 118.2 L 10.0 121.0 L 10.0 128.0 L 9.3 130.2 L 9.3 144.5 L 10.0 146.5 L 10.0 151.8 L 11.0 154.5 L 11.0 157.5 L 12.0 160.5 L 12.0 162.8 L 13.0 165.5 L 13.1 167.5 L 16.2 177.8 L 17.9 181.2 L 18.1 183.0 L 19.9 186.2 L 20.2 188.0 L 25.2 198.0 L 30.3 206.5 L 34.5 212.5 L 39.8 218.8 L 45.2 224.2 L 52.5 229.4 L 56.5 231.4 L 65.2 233.7 L 77.0 233.7 L 78.5 232.8 L 80.0 232.7 L 81.5 231.8 L 83.0 231.6 L 87.0 229.5 L 93.0 224.7 L 94.0 223.0 L 98.4 218.2 L 103.6 208.0 L 104.9 204.2 L 107.5 199.2 L 108.9 195.2 L 110.6 192.2 L 112.9 186.2 L 116.6 178.8 L 116.9 177.2 L 120.5 170.0 L 123.9 161.2 L 125.6 158.0 L 125.9 156.2 L 130.5 147.0 L 130.9 145.2 L 132.7 141.8 L 132.9 140.2 L 136.5 133.2 L 136.9 131.2 L 141.6 121.8 L 144.9 113.2 L 147.1 108.8 L 148.3 107.6 L 149.9 109.3 L 151.1 113.2 L 152.9 116.2 L 153.3 118.0 L 160.9 134.2 L 162.1 138.0 L 164.9 143.2 L 165.2 145.0 L 172.9 161.2 L 173.1 163.0 L 181.9 181.2 L 182.3 183.0 L 185.1 189.2 L 187.3 192.6 L 187.9 192.2 L 197.4 178.5 L 200.4 173.5 L 203.6 167.2 L 203.7 164.8 L 201.9 161.5 L 201.5 159.8 L 198.6 153.5 L 195.9 148.5 L 195.5 146.8 L 191.9 139.5 L 189.5 133.5 L 186.9 128.5 L 185.6 124.5 L 182.9 119.5 L 182.6 118.0 L 178.9 110.5 L 177.6 106.5 L 174.9 101.5 L 174.6 100.0 L 170.9 92.5 L 166.5 81.5 L 164.7 78.5 L 160.5 74.1 L 158.2 72.4 L 154.2 70.4 L 150.0 69.4 L 146.8 69.5 L 143.0 70.0 L 139.8 71.3 L 135.2 74.3 L 132.3 77.2 L 130.1 80.5 L 124.2 93.8 L 123.9 95.5 L 122.1 98.5 L 120.9 102.5 L 114.1 116.8 L 113.9 118.5 L 111.2 123.5 L 109.9 127.5 L 107.2 132.8 L 106.9 134.5 L 104.1 139.8 L 103.9 141.5 L 102.1 144.5 L 99.9 150.5 L 94.1 162.8 L 92.9 166.5 L 86.1 180.8 L 85.9 182.5 L 83.2 187.5 L 81.9 191.5 L 76.0 203.2 L 73.5 205.9 L 71.2 206.2 L 66.2 205.9 L 64.0 204.7 L 60.5 201.5 L 58.0 198.8 L 52.9 191.5 L 49.9 186.5 L 44.9 176.5 L 44.5 174.8 L 42.9 171.5 L 41.6 166.8 L 40.8 165.2 L 39.7 159.5 L 38.8 157.2 L 38.7 154.8 L 37.8 152.5 L 37.5 146.0 L 36.8 144.0 L 36.8 127.5 L 37.5 125.8 L 37.8 119.2 L 38.5 117.8 L 39.8 110.2 L 40.8 106.5 L 41.6 105.0 L 41.8 103.5 L 42.6 102.0 L 42.8 100.5 L 44.6 96.8 L 44.9 95.2 L 49.6 87.2 L 50.9 84.3 L 54.4 79.5 L 55.1 78.0 L 58.0 74.0 L 62.5 69.2 L 74.0 58.0 L 87.2 48.9 L 100.2 42.9 L 109.2 39.9 L 111.8 39.7 L 113.5 38.8 L 117.0 38.5 L 118.5 37.8 L 124.8 37.5 L 126.8 36.8 L 139.2 36.8 L 141.2 37.5 L 148.2 37.8 L 150.8 38.7 L 153.2 38.8 L 155.0 39.7 L 157.5 39.9 L 161.8 41.6 L 166.5 42.9 L 180.8 50.0 L 190.5 56.9 L 196.2 62.2 L 198.0 63.3 L 202.7 68.0 L 213.7 83.0 L 220.9 96.2 L 221.3 98.0 L 223.9 103.2 L 224.1 105.0 L 224.9 106.2 L 227.1 113.2 L 227.5 113.6 L 228.6 112.2 L 231.6 105.8 L 231.9 104.3 L 233.4 102.2 L 233.9 100.2 L 238.5 91.0 L 238.9 89.2 L 240.6 86.2 L 243.1 80.8 L 243.1 80.0 L 240.6 74.8 L 238.9 72.5 L 236.2 67.2 L 232.5 61.5 L 225.5 52.2 L 217.8 43.8 L 216.0 42.7 L 210.5 37.3 Z",
    "M 478.4 60.2 L 472.7 53.3 L 469.0 49.7 L 468.2 48.0 L 460.8 40.5 L 458.0 38.7 L 452.5 33.5 L 449.3 31.9 L 446.5 29.5 L 441.2 26.1 L 430.2 20.2 L 428.2 19.9 L 423.2 17.4 L 418.2 15.9 L 417.0 15.1 L 411.5 13.9 L 410.2 13.1 L 408.5 12.9 L 407.2 12.3 L 402.5 12.0 L 400.5 11.0 L 397.5 10.9 L 395.8 10.0 L 389.8 10.0 L 387.5 9.3 L 371.0 9.3 L 369.2 10.0 L 363.5 10.0 L 361.5 11.0 L 358.2 11.0 L 356.2 12.0 L 351.8 12.3 L 350.5 12.9 L 348.8 13.1 L 347.2 13.9 L 341.8 15.1 L 333.5 18.1 L 330.5 19.9 L 328.8 20.1 L 318.5 25.4 L 313.5 28.9 L 312.2 29.3 L 300.0 38.5 L 291.7 46.7 L 290.4 47.5 L 283.5 55.2 L 275.4 66.5 L 271.9 73.5 L 269.1 77.5 L 260.1 95.5 L 258.9 99.5 L 255.1 106.5 L 252.3 112.8 L 251.9 114.5 L 248.1 121.8 L 247.9 123.5 L 245.1 128.5 L 243.9 132.5 L 240.1 139.5 L 237.3 145.8 L 236.9 147.5 L 234.2 152.5 L 233.9 154.5 L 230.1 161.5 L 227.9 167.5 L 226.7 169.0 L 222.9 177.5 L 219.1 183.5 L 217.9 186.5 L 216.2 188.5 L 214.9 191.5 L 206.7 203.7 L 204.3 206.2 L 202.7 208.7 L 191.7 219.7 L 189.2 221.3 L 179.7 229.7 L 173.2 234.3 L 170.8 236.7 L 158.2 246.3 L 155.8 248.7 L 145.2 256.5 L 135.7 264.7 L 134.3 265.3 L 128.3 270.1 L 125.7 272.7 L 124.2 273.3 L 121.8 275.7 L 119.2 277.3 L 115.7 280.7 L 107.0 287.1 L 106.0 286.9 L 105.6 286.0 L 105.6 245.6 L 105.0 245.6 L 98.5 249.9 L 93.3 252.1 L 92.5 252.9 L 87.8 254.1 L 86.2 254.9 L 79.3 256.3 L 79.0 257.5 L 79.0 317.2 L 81.3 322.5 L 85.3 326.5 L 89.0 328.5 L 95.8 328.7 L 99.8 327.6 L 101.2 326.8 L 107.0 322.0 L 108.4 321.4 L 117.0 314.0 L 118.5 313.4 L 132.0 302.1 L 133.5 301.4 L 137.5 298.2 L 142.0 294.0 L 143.5 293.4 L 156.0 283.0 L 157.8 282.2 L 166.0 275.0 L 172.5 270.5 L 175.0 268.0 L 182.5 262.5 L 190.0 256.0 L 196.5 251.5 L 206.0 243.0 L 208.5 241.5 L 218.0 232.0 L 219.9 229.3 L 227.7 220.2 L 230.4 216.5 L 231.0 215.0 L 235.4 209.5 L 238.9 203.2 L 240.6 201.2 L 242.9 196.2 L 244.5 194.0 L 258.6 165.2 L 259.9 161.2 L 262.6 156.2 L 264.9 150.2 L 266.4 148.2 L 266.9 146.2 L 269.5 141.2 L 270.9 137.2 L 273.5 132.2 L 274.9 128.2 L 277.6 123.2 L 280.5 117.0 L 280.9 115.2 L 284.6 108.0 L 284.9 106.2 L 292.9 90.2 L 296.4 85.2 L 297.9 82.3 L 302.4 76.5 L 303.0 75.0 L 308.0 69.8 L 309.0 68.0 L 314.0 63.0 L 315.8 62.0 L 322.0 56.0 L 323.5 55.4 L 331.2 49.9 L 338.2 45.9 L 342.2 44.6 L 345.2 42.9 L 347.8 42.5 L 351.5 40.8 L 357.2 39.7 L 359.2 38.8 L 361.8 38.6 L 363.5 37.8 L 372.8 37.5 L 375.2 36.8 L 385.0 36.8 L 387.0 37.5 L 395.0 37.8 L 397.0 38.7 L 399.5 38.8 L 401.5 39.7 L 407.2 40.8 L 411.8 42.7 L 413.5 42.9 L 427.5 49.9 L 433.5 53.9 L 438.8 58.0 L 450.5 69.8 L 457.7 79.0 L 465.9 93.2 L 469.0 101.2 L 471.1 108.8 L 471.9 110.0 L 471.7 111.5 L 472.1 114.0 L 472.9 115.5 L 473.0 118.5 L 474.0 120.5 L 474.3 129.5 L 475.0 131.5 L 475.0 141.0 L 474.3 143.0 L 473.9 153.2 L 473.1 154.8 L 472.9 157.2 L 472.3 158.5 L 470.9 165.2 L 470.1 166.8 L 468.9 172.2 L 467.1 175.5 L 466.9 177.5 L 462.9 185.5 L 459.4 190.5 L 457.9 193.5 L 456.3 195.3 L 455.7 196.7 L 451.5 201.2 L 450.5 203.0 L 441.7 211.7 L 432.5 218.9 L 426.5 222.1 L 424.5 223.9 L 422.2 224.6 L 418.5 226.9 L 416.5 227.1 L 413.5 228.9 L 408.8 230.3 L 405.2 231.9 L 401.8 232.3 L 400.5 232.9 L 398.8 233.1 L 397.2 233.9 L 395.0 234.0 L 392.2 235.0 L 386.5 235.2 L 366.5 235.0 L 364.8 234.3 L 360.5 233.9 L 359.2 233.1 L 356.0 232.3 L 352.5 231.9 L 349.0 230.3 L 344.2 228.9 L 332.2 222.9 L 323.0 216.7 L 319.0 213.7 L 307.0 201.7 L 297.1 187.8 L 292.0 177.8 L 289.6 171.5 L 287.9 168.5 L 286.7 163.8 L 285.8 162.2 L 285.5 159.4 L 284.2 160.8 L 283.9 162.5 L 281.1 167.5 L 278.3 173.8 L 277.9 175.5 L 273.1 184.5 L 269.1 194.2 L 274.3 204.2 L 282.0 215.2 L 284.7 218.0 L 286.5 220.8 L 300.2 234.2 L 311.2 242.4 L 321.5 248.6 L 333.5 254.4 L 338.5 255.9 L 341.8 257.4 L 345.2 257.8 L 349.8 259.7 L 358.2 260.8 L 360.2 261.7 L 364.0 261.8 L 365.8 262.5 L 388.2 262.7 L 393.8 262.5 L 395.5 261.8 L 399.0 261.7 L 400.5 260.8 L 408.5 259.7 L 423.8 254.6 L 438.2 247.6 L 445.5 243.2 L 452.4 238.4 L 459.2 232.7 L 469.7 222.5 L 472.0 219.0 L 475.7 215.2 L 483.4 204.5 L 491.4 189.2 L 491.9 187.2 L 494.7 181.0 L 494.9 179.2 L 496.6 175.8 L 497.9 170.2 L 498.7 168.5 L 498.8 166.5 L 499.5 165.2 L 499.8 160.5 L 500.6 159.0 L 500.8 155.2 L 501.7 153.2 L 501.8 148.8 L 502.5 146.5 L 502.5 128.0 L 501.8 126.2 L 501.7 120.0 L 500.8 118.2 L 500.7 114.2 L 499.8 112.2 L 499.4 107.5 L 498.8 106.2 L 498.6 104.5 L 497.8 103.2 L 497.7 101.2 L 496.9 99.5 L 496.7 97.8 L 495.8 96.2 L 494.6 91.8 L 493.8 90.2 L 493.7 88.8 L 486.4 73.5 Z",
    "M 350.0 88.0 L 348.0 88.7 L 344.1 92.5 L 343.3 96.0 L 343.3 175.2 L 344.1 179.2 L 347.3 182.7 L 350.5 184.4 L 354.0 184.4 L 358.2 182.4 L 363.2 178.9 L 368.5 176.2 L 386.2 164.9 L 394.2 160.4 L 399.2 156.9 L 402.5 155.2 L 407.2 151.9 L 421.5 143.4 L 423.6 141.2 L 424.7 139.0 L 425.4 135.8 L 424.8 134.2 L 424.6 132.0 L 423.8 130.5 L 419.2 126.4 L 406.2 118.9 L 404.2 117.1 L 396.2 112.9 L 391.5 109.4 L 388.2 107.9 L 378.2 101.9 L 373.2 98.4 L 368.2 95.9 L 360.2 90.4 L 358.3 89.9 L 356.0 88.3 Z"
  ];
  const STROKE_DS = [
    "M 226.9 114.5 C 227.1 109.7, 227.4 104.5, 227.6 100.1 C 227.8 95.7, 228.4 92.0, 228.0 88.1 C 227.6 84.2, 226.8 80.2, 225.3 76.6 C 223.7 73.1, 221.0 69.9, 218.7 66.7 C 216.3 63.5, 214.0 60.2, 211.3 57.3 C 208.7 54.4, 205.6 51.7, 202.6 49.1 C 199.6 46.5, 196.6 43.9, 193.3 41.7 C 190.0 39.4, 186.5 37.4, 183.0 35.5 C 179.5 33.7, 175.9 31.9, 172.3 30.4 C 168.6 28.9, 164.8 27.7, 160.9 26.7 C 157.1 25.7, 153.2 24.8, 149.2 24.2 C 145.3 23.6, 141.3 23.2, 137.3 23.0 C 133.4 22.9, 129.4 23.0, 125.4 23.3 C 121.4 23.5, 117.4 23.9, 113.5 24.7 C 109.6 25.4, 105.7 26.3, 101.9 27.5 C 98.1 28.7, 94.4 30.2, 90.8 31.7 C 87.1 33.3, 83.4 35.0, 80.0 36.9 C 76.5 38.8, 73.1 41.0, 69.9 43.3 C 66.7 45.6, 63.6 48.2, 60.6 50.9 C 57.7 53.5, 54.9 56.4, 52.2 59.3 C 49.5 62.2, 46.8 65.2, 44.5 68.4 C 42.1 71.6, 40.0 75.0, 38.0 78.5 C 36.0 81.9, 34.2 85.5, 32.5 89.1 C 30.9 92.7, 29.4 96.4, 28.1 100.2 C 26.9 104.0, 26.0 107.9, 25.3 111.8 C 24.5 115.7, 24.0 119.7, 23.6 123.6 C 23.2 127.6, 23.0 131.6, 23.0 135.5 C 23.0 139.5, 23.2 143.5, 23.6 147.5 C 24.0 151.4, 24.5 155.4, 25.3 159.3 C 26.0 163.2, 27.0 167.1, 28.2 170.9 C 29.5 174.7, 31.0 178.4, 32.6 182.0 C 34.1 185.7, 35.8 189.3, 37.8 192.8 C 39.7 196.2, 41.9 199.6, 44.3 202.8 C 46.7 206.0, 49.1 209.4, 52.2 211.7 C 55.3 214.1, 59.1 215.9, 62.8 216.8 C 66.6 217.7, 71.0 218.0, 74.7 217.1 C 78.4 216.3, 82.4 214.4, 85.1 211.8 C 87.8 209.2, 89.2 205.0, 91.0 201.5 C 92.8 197.9, 94.3 194.2, 96.0 190.6 C 97.6 186.9, 99.2 183.3, 100.8 179.7 C 102.5 176.0, 104.1 172.4, 105.7 168.7 C 107.3 165.1, 108.9 161.5, 110.5 157.8 C 112.1 154.1, 113.5 150.4, 115.1 146.8 C 116.7 143.1, 118.4 139.5, 120.0 135.9 C 121.7 132.2, 121.8 132.4, 125.0 125.0 C 128.2 117.6, 134.5 102.7, 139.2 91.5 L 148.0 86.0 L 161.3 91.5 L 195.2 195.0",
    "M 92.2 250.0 L 93.5 311.5 L 115.0 297.5 C 119.3 294.4, 123.7 291.4, 128.0 288.0 C 132.3 284.6, 136.3 280.8, 140.6 277.2 C 144.8 273.7, 149.2 270.4, 153.6 267.0 C 157.9 263.5, 162.2 260.1, 166.6 256.7 C 170.9 253.2, 175.2 249.7, 179.5 246.3 C 183.8 242.9, 188.3 239.5, 192.5 236.0 C 196.7 232.5, 201.0 228.9, 204.9 225.0 C 208.8 221.1, 212.4 216.9, 215.8 212.5 C 219.2 208.2, 222.2 203.5, 225.1 198.8 C 228.1 194.2, 230.8 189.3, 233.4 184.5 C 236.0 179.6, 238.5 174.7, 240.9 169.7 C 243.3 164.7, 245.4 159.6, 247.7 154.6 C 250.0 149.6, 252.4 144.6, 254.7 139.5 C 257.0 134.5, 259.2 129.4, 261.5 124.4 C 263.8 119.4, 266.2 114.4, 268.4 109.4 C 270.7 104.3, 272.8 99.2, 275.2 94.2 C 277.6 89.3, 280.1 84.3, 282.9 79.5 C 285.7 74.8, 288.8 70.1, 292.2 65.8 C 295.6 61.5, 299.3 57.4, 303.3 53.6 C 307.3 49.8, 311.6 46.2, 316.0 43.0 C 320.5 39.8, 325.3 36.9, 330.2 34.4 C 335.1 31.9, 340.3 29.8, 345.5 28.1 C 350.8 26.5, 356.3 25.3, 361.7 24.5 C 367.2 23.6, 372.7 23.1, 378.2 23.0 C 383.7 23.0, 389.3 23.4, 394.7 24.2 C 400.2 25.0, 405.7 26.1, 410.9 27.7 C 416.2 29.2, 421.4 31.3, 426.3 33.7 C 431.3 36.1, 436.2 38.9, 440.7 42.0 C 445.1 45.2, 449.3 48.9, 453.3 52.8 C 457.2 56.6, 460.9 60.8, 464.2 65.2 C 467.6 69.6, 470.6 74.3, 473.2 79.1 C 475.9 83.9, 478.2 89.0, 480.1 94.1 C 482.1 99.3, 483.6 104.7, 484.8 110.0 C 485.9 115.4, 486.6 120.9, 487.1 126.4 C 487.5 131.9, 487.6 137.4, 487.3 142.9 C 487.0 148.4, 486.4 154.0, 485.3 159.4 C 484.2 164.8, 482.7 170.1, 480.9 175.3 C 479.1 180.5, 477.2 185.7, 474.6 190.6 C 472.1 195.5, 469.0 200.2, 465.7 204.6 C 462.4 209.0, 458.7 213.2, 454.8 217.1 C 450.9 221.0, 446.7 224.6, 442.2 227.8 C 437.7 231.0, 433.0 234.0, 428.1 236.5 C 423.2 239.0, 418.0 241.0, 412.7 242.7 C 407.5 244.4, 402.1 245.7, 396.7 246.6 C 391.2 247.5, 385.7 247.9, 380.2 248.0 C 374.6 248.0, 369.1 247.5, 363.6 246.8 C 358.2 246.1, 352.7 245.2, 347.4 243.8 C 342.1 242.3, 336.8 240.3, 331.9 237.9 C 326.9 235.5, 322.2 232.5, 317.7 229.4 C 313.1 226.3, 308.7 222.9, 304.7 219.1 C 300.6 215.4, 296.8 211.3, 293.4 207.0 C 290.1 202.6, 286.2 198.1, 284.6 193.0 C 283.0 187.9, 283.9 182.4, 284.0 176.5 C 284.1 170.6, 284.7 163.8, 285.0 157.5",
    "M 353.0 173.5 L 353.0 97.5 L 413.0 135.5 L 353.0 173.5"
  ];

  // Smooth exit curtain when clicking cross-page nav links
  function attachNavTransitions() {
    let curtain = document.getElementById('asapsNavCurtain');
    if (!curtain) {
      curtain = document.createElement('div');
      curtain.id = 'asapsNavCurtain';
      curtain.style.cssText = 'position:fixed;inset:0;z-index:9998;background:#0b0d14;opacity:0;pointer-events:none;transition:opacity 0.18s ease;';
      document.body.appendChild(curtain);
    }
    document.querySelectorAll('a.nav-link, a.nav-brand').forEach(link => {
      const href = link.getAttribute('href') || '';
      if (!href || href.startsWith('#') || link.target === '_blank') return;
      link.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        curtain.style.pointerEvents = 'auto';
        curtain.style.opacity = '1';
        setTimeout(() => { window.location.href = link.href; }, 175);
      });
    });
    window.addEventListener('pageshow', () => {
      if (curtain) {
        curtain.style.opacity = '0';
        curtain.style.pointerEvents = 'none';
      }
    });
  }

  // Only run the splash renderer if #botSplashRoot exists (bot page); main page has its own inline engine
  function initBotSplash() {
    const root = document.getElementById('botSplashRoot');
    const backdrop = document.getElementById('botSplashBackdrop');
    const canvas = document.getElementById('botSplashCanvas');
    if (!root || !canvas) return;

    const BG_R = 11, BG_G = 13, BG_B = 20;
    const BASE_MIX = 0.34, OVERLAP = 32, END_RUNWAY = 240, LEAD = 120, PERIOD_MS = 2200;

    function parseDense(d) {
      const tokens = d.replace(/,/g, ' ').trim().split(/\s+/);
      const pts = [];
      let cur = [0, 0], cmd = '', i = 0;
      while (i < tokens.length) {
        const t = tokens[i];
        if (t === 'M' || t === 'L' || t === 'C') { cmd = t; i++; continue; }
        if (cmd === 'M' || cmd === 'L') {
          const nx = parseFloat(tokens[i]), ny = parseFloat(tokens[i + 1]);
          if (cmd === 'L' && pts.length > 0) {
            for (let s = 1; s <= 12; s++) {
              const u = s / 12;
              pts.push([cur[0] + (nx - cur[0]) * u, cur[1] + (ny - cur[1]) * u]);
            }
          } else pts.push([nx, ny]);
          cur = [nx, ny]; i += 2;
          if (cmd === 'M') cmd = 'L';
        } else if (cmd === 'C') {
          const x1 = parseFloat(tokens[i]), y1 = parseFloat(tokens[i + 1]);
          const x2 = parseFloat(tokens[i + 2]), y2 = parseFloat(tokens[i + 3]);
          const x3 = parseFloat(tokens[i + 4]), y3 = parseFloat(tokens[i + 5]);
          const p0x = cur[0], p0y = cur[1];
          for (let s = 1; s <= 12; s++) {
            const u = s / 12, mu = 1 - u;
            pts.push([
              mu*mu*mu*p0x + 3*mu*mu*u*x1 + 3*mu*u*u*x2 + u*u*u*x3,
              mu*mu*mu*p0y + 3*mu*mu*u*y1 + 3*mu*u*u*y2 + u*u*u*y3
            ]);
          }
          cur = [x3, y3]; i += 6;
        } else i++;
      }
      return pts;
    }

    function resample(dense, step) {
      const out = [];
      let total = 0, accum = 0;
      if (!dense.length) return { samples: out, len: 1 };
      out.push([dense[0][0], dense[0][1], 0]);
      for (let i = 1; i < dense.length; i++) {
        const d = Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]);
        total += d; accum += d;
        if (accum >= step || i === dense.length - 1) {
          out.push([dense[i][0], dense[i][1], total]);
          accum = 0;
        }
      }
      return { samples: out, len: Math.max(1, total) };
    }

    const parsed = STROKE_DS.map(d => resample(parseDense(d), 4.5));
    const offsets = [0, Math.max(0, parsed[0].len - OVERLAP), 0];
    offsets[2] = Math.max(offsets[1], offsets[1] + parsed[1].len - OVERLAP);
    const totalDist = offsets[2] + parsed[2].len + END_RUNWAY;
    const flowLen = totalDist * 0.52;
    const tailLen = flowLen - LEAD;
    for (let k = 0; k < 3; k++) {
      for (const s of parsed[k].samples) s[2] += offsets[k];
    }

    const paths2D = PIECE_DS.map(d => new Path2D(d));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(260 * dpr), h = Math.round(172 * dpr);
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.createImageData(w, h);
    const out = imgData.data;

    const off = document.createElement('canvas');
    off.width = w; off.height = h;
    const octx = off.getContext('2d', { willReadFrequently: true });
    const sx = w / 512, sy = h / 338, invSx = 512 / w, invSy = 338 / h;
    const pOff = [], pR = [], pG = [], pB = [], pA = [], pGPos = [];
    const triLeft = 343.3, triW = 425.4 - 343.3;

    for (let k = 0; k < 3; k++) {
      octx.clearRect(0, 0, w, h);
      octx.save();
      octx.scale(sx, sy);
      const grad = octx.createLinearGradient(0, 0, 512, 338);
      grad.addColorStop(0, '#7DD3FC');
      grad.addColorStop(0.48, '#A5B4FC');
      grad.addColorStop(1, '#FFFFFF');
      octx.fillStyle = grad;
      octx.fill(paths2D[k]);
      octx.restore();

      const data = octx.getImageData(0, 0, w, h).data;
      const samples = parsed[k].samples;
      const sLen = samples.length;
      const gStart = samples[0][2], gSpan = samples[sLen - 1][2] - gStart;

      for (let y = 0; y < h; y++) {
        const vy = (y + 0.5) * invSy, row = y * w;
        for (let x = 0; x < w; x++) {
          const idx = (row + x) * 4, a = data[idx + 3];
          if (a === 0) continue;
          const vx = (x + 0.5) * invSx;
          let gPos = 0;
          if (k === 2) {
            let u = (vx - triLeft) / triW;
            if (u < 0) u = 0; else if (u > 1) u = 1;
            gPos = gStart + u * gSpan;
          } else {
            let bestD2 = 1e18, bestG = 0;
            for (let s = 0; s < sLen; s++) {
              const dx = vx - samples[s][0], dy = vy - samples[s][1];
              const d2 = dx * dx + dy * dy;
              if (d2 < bestD2) { bestD2 = d2; bestG = samples[s][2]; }
            }
            gPos = bestG;
          }
          pOff.push(idx); pR.push(data[idx]); pG.push(data[idx + 1]); pB.push(data[idx + 2]); pA.push(a); pGPos.push(gPos);
        }
      }
    }

    const count = pOff.length;
    const tOff = new Int32Array(pOff), tR = new Uint8Array(pR), tG = new Uint8Array(pG), tB = new Uint8Array(pB), tA = new Uint8Array(pA), tGPos = new Float32Array(pGPos);

    // Optional mini animated logos in navbar & footer on the Bot page
    const miniCanvas = document.getElementById('botMiniCanvas');
    const navCanvas = document.getElementById('botNavCanvas');
    let miniCtx = null, navCtx = null;
    if (miniCanvas) {
      miniCanvas.width = 48; miniCanvas.height = 32;
      miniCtx = miniCanvas.getContext('2d');
    }
    if (navCanvas) {
      navCanvas.width = 48; navCanvas.height = 32;
      navCtx = navCanvas.getContext('2d');
    }

    function renderFrame(headDist) {
      out.fill(0);
      for (let i = 0; i < count; i++) {
        const idx = tOff[i];
        let behind = headDist - tGPos[i];
        if (behind < 0) behind += totalDist;
        if (behind >= totalDist) behind -= totalDist;
        let flow = 0, peak = 0;
        if (behind < LEAD) {
          const u = behind / LEAD;
          flow = 0.5 - 0.5 * Math.cos(Math.PI * u);
          peak = 0.28 * flow * flow;
        } else if (behind < flowLen) {
          const u = 1 - (behind - LEAD) / tailLen;
          flow = Math.pow(u, 1.65);
          const dt = (behind - LEAD) / 75;
          peak = 0.28 * Math.exp(-(dt * dt));
        }
        const lum = BASE_MIX + (1 - BASE_MIX) * flow;
        let sr = BG_R + (tR[i] - BG_R) * lum;
        let sg = BG_G + (tG[i] - BG_G) * lum;
        let sb = BG_B + (tB[i] - BG_B) * lum;
        if (peak > 0.004) {
          sr += (255 - sr) * peak; sg += (255 - sg) * peak; sb += (255 - sb) * peak;
        }
        const sa = tA[i] / 255, da = out[idx + 3] / 255;
        const outA = sa + da * (1 - sa);
        if (outA > 0.0001) {
          const inv = 1 / outA, rem = da * (1 - sa);
          out[idx] = Math.min(255, Math.round((sr * sa + out[idx] * rem) * inv));
          out[idx + 1] = Math.min(255, Math.round((sg * sa + out[idx + 1] * rem) * inv));
          out[idx + 2] = Math.min(255, Math.round((sb * sa + out[idx + 2] * rem) * inv));
          out[idx + 3] = Math.round(outA * 255);
        }
      }
      ctx.putImageData(imgData, 0, 0);
      if (miniCtx) {
        miniCtx.clearRect(0, 0, 48, 32);
        miniCtx.drawImage(canvas, 0, 0, 48, 32);
      }
      if (navCtx) {
        navCtx.clearRect(0, 0, 48, 32);
        navCtx.drawImage(canvas, 0, 0, 48, 32);
      }
    }

    const start = performance.now();
    const MIN_MS = 950, FADE_MS = 240;
    let exiting = false, exitStart = 0, splashDone = false;
    root.addEventListener('click', () => { if (!exiting && performance.now() - start > 180) { exiting = true; exitStart = performance.now(); } });

    function tick(now) {
      const elapsed = now - start;
      renderFrame(((elapsed % PERIOD_MS) / PERIOD_MS) * totalDist);
      if (!splashDone) {
        if (!exiting && elapsed >= MIN_MS) {
          exiting = true;
          exitStart = now;
          root.style.pointerEvents = 'none';
        }
        if (exiting) {
          const p = Math.min(1, (now - exitStart) / FADE_MS);
          const op = String(1 - p);
          if (backdrop) backdrop.style.opacity = op;
          canvas.style.opacity = op;
          canvas.style.transform = `scale(${1 + p * 0.04})`;
          if (p >= 1) {
            splashDone = true;
            root.style.display = 'none';
            if (!miniCtx && !navCtx) return;
          }
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { attachNavTransitions(); initBotSplash(); });
  } else {
    attachNavTransitions();
    initBotSplash();
  }
})();
