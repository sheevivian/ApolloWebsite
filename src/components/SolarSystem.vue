<template>
  <div class="space-bg">
      <div class="solar-syst">
      <div class="sun"></div>
      <div class="mercury"></div>
      <div class="venus"></div>
      <div class="earth"></div>
      <div class="mars"></div>
      <div class="jupiter"></div>
      <div class="saturn"></div>
      <div class="uranus"></div>
      <div class="neptune"></div>
      <div class="asteroids-belt"></div>
      </div>
  </div>
</template>

<style scoped>
.space-bg {
  height: 100%;
  width: 100%;
  background-attachment: fixed;
  position: relative;
}

.solar-syst {
  margin: 0 auto;
  width: 100%;
  height: 100%;
  transform: scale(0.8); /* 根據需要縮放 */
  transform-origin: center center;
  position: relative;
}

.solar-syst:after {
  content: "";
  position: absolute;
}

.solar-syst div {
  border-radius: 1000px;
  top: 50%;
  left: 50%;
  position: absolute;
  z-index: 999;
}

.solar-syst div:not(.sun) {
  border: 1px solid rgba(255, 255, 255, 0.5);
}

.solar-syst div:not(.sun):before {
  left: 50%;
  border-radius: 100px;
  content: "";
  position: absolute;
}

.solar-syst div:not(.asteroids-belt):before {
  box-shadow: inset 0 6px 0 -2px rgba(0, 0, 0, 0.25);
}

.sun {
  background: radial-gradient(ellipse at center, #ffd000 1%, #f9b700 39%, #f9b700 39%, #e06317 100%);
  height: 40px;
  width: 40px;
  margin-top: -20px;
  margin-left: -20px;
  background-clip: padding-box;
  border: 0 !important;
  background-position: -28px -103px;
  background-size: 175%;
  box-shadow: 0 0 10px 2px rgba(255, 107, 0, 0.4), 0 0 22px 11px rgba(255, 203, 0, 0.13);
}

.mercury {
  height: 70px;
  width: 70px;
  margin-top: -35px;
  margin-left: -35px;
  -webkit-animation: orb 7.1867343561s linear infinite;
          animation: orb 7.1867343561s linear infinite;
}
.mercury:before {
  height: 4px;
  width: 4px;
  background: #9f5e26;
  margin-top: -2px;
  margin-left: -2px;
}

.venus {
  height: 100px;
  width: 100px;
  margin-top: -50px;
  margin-left: -50px;
  -webkit-animation: orb 18.4555338265s linear infinite;
          animation: orb 18.4555338265s linear infinite;
}
.venus:before {
  height: 8px;
  width: 8px;
  background: #beb768;
  margin-top: -4px;
  margin-left: -4px;
}

.earth {
  height: 145px;
  width: 145px;
  margin-top: -72.5px;
  margin-left: -72.5px;
  -webkit-animation: orb 30s linear infinite;
          animation: orb 30s linear infinite;
}
.earth:before {
  height: 6px;
  width: 6px;
  background: #11abe9;
  margin-top: -3px;
  margin-left: -3px;
}
.earth:after {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 50%;
  top: 0px;
  margin-left: -9px;
  margin-top: -9px;
  border-radius: 100px;
  box-shadow: 0 -10px 0 -8px grey;
  -webkit-animation: orb 2.2440352158s linear infinite;
          animation: orb 2.2440352158s linear infinite;
}

.mars {
  height: 190px;
  width: 190px;
  margin-top: -95px;
  margin-left: -95px;
  -webkit-animation: orb 56.4261314589s linear infinite;
          animation: orb 56.4261314589s linear infinite;
}
.mars:before {
  height: 6px;
  width: 6px;
  background: #cf3921;
  margin-top: -3px;
  margin-left: -3px;
}

.jupiter {
  height: 340px;
  width: 340px;
  margin-top: -170px;
  margin-left: -170px;
  -webkit-animation: orb 355.7228171013s linear infinite;
          animation: orb 355.7228171013s linear infinite;
}
.jupiter:before {
  height: 18px;
  width: 18px;
  background: #c76e2a;
  margin-top: -9px;
  margin-left: -9px;
}

.saturn {
  height: 440px;
  width: 440px;
  margin-top: -220px;
  margin-left: -220px;
  -webkit-animation: orb 882.6952471456s linear infinite;
          animation: orb 882.6952471456s linear infinite;
}
.saturn:before {
  height: 12px;
  width: 12px;
  background: #e7c194;
  margin-top: -6px;
  margin-left: -6px;
}
.saturn:after {
  position: absolute;
  content: "";
  height: 2.34%;
  width: 4.676%;
  left: 50%;
  top: 0px;
  transform: rotateZ(-52deg);
  margin-left: -2.3%;
  margin-top: -1.2%;
  border-radius: 50% 50% 50% 50%;
  box-shadow: 0 1px 0 1px #987641, 3px 1px 0 #987641, -3px 1px 0 #987641;
  -webkit-animation: orb 882.6952471456s linear infinite;
          animation: orb 882.6952471456s linear infinite;
  animation-direction: reverse;
  transform-origin: 52% 60%;
}

.uranus {
  height: 520px;
  width: 520px;
  margin-top: -260px;
  margin-left: -260px;
  -webkit-animation: orb 2512.4001967933s linear infinite;
          animation: orb 2512.4001967933s linear infinite;
}
.uranus:before {
  height: 10px;
  width: 10px;
  background: #b5e3e3;
  margin-top: -5px;
  margin-left: -5px;
}

.neptune {
  height: 630px;
  width: 630px;
  margin-top: -315px;
  margin-left: -315px;
  -webkit-animation: orb 4911.7838624549s linear infinite;
          animation: orb 4911.7838624549s linear infinite;
}
.neptune:before {
  height: 10px;
  width: 10px;
  background: #175e9e;
  margin-top: -5px;
  margin-left: -5px;
}

.asteroids-belt {
  opacity: 0.9;
  border-color: transparent !important;
  height: 300px;
  width: 300px;
  margin-top: -150px;
  margin-left: -150px;
  -webkit-animation: orb 179.9558282773s linear infinite;
          animation: orb 179.9558282773s linear infinite;
  overflow: hidden;
}
.asteroids-belt:before {
  top: 50%;
  height: 210px;
  width: 210px;
  margin-left: -105px;
  margin-top: -105px;
  background: transparent;
  border-radius: 140px !important;
  box-shadow: -10px -82px 0 -104px rgba(255, 255, 255, 0.544) , 69px 144px 0 -104px rgba(255,255,255, 0.864) , 79px -129px 0 -104px rgba(255,255,255, 0.269) , 106px -76px 0 -104px rgba(255,255,255, 0.812) , -113px -106px 0 -104px rgba(255,255,255, 0.841) , 28px -80px 0 -104px rgba(255,255,255, 0.453) , 35px 24px 0 -104px rgba(255,255,255, 0.744) , 30px 3px 0 -104px rgba(255,255,255, 0.652) , -1px -17px 0 -104px rgba(255,255,255, 0.142) , -9px -117px 0 -104px rgba(255,255,255, 0.492) , 145px -92px 0 -104px rgba(255,255,255, 0.046) , 143px 134px 0 -104px rgba(255,255,255, 0.523) , 62px -32px 0 -104px rgba(255,255,255, 0.979) , 90px 20px 0 -104px rgba(255,255,255, 0.731) , -9px -121px 0 -104px rgba(255,255,255, 0.244) , 2px -55px 0 -104px rgba(255,255,255, 0.061) , -144px 30px 0 -104px rgba(255,255,255, 0.665) , 42px -72px 0 -104px rgba(255,255,255, 0.533) , 70px 137px 0 -104px rgba(255,255,255, 0.32) , 132px 0px 0 -104px rgba(255,255,255, 0.683) , 0px 64px 0 -104px rgba(255,255,255, 0.843) , -83px -4px 0 -104px rgba(255,255,255, 0.598) , -32px -33px 0 -104px rgba(255,255,255, 0.047) , -44px -5px 0 -104px rgba(255,255,255, 0.983) , -144px -144px 0 -104px rgba(255,255,255, 0.81) , 78px 83px 0 -104px rgba(255,255,255, 0.167) , -134px 114px 0 -104px rgba(255,255,255, 0.436) , -9px 99px 0 -104px rgba(255,255,255, 0.416) , 82px 111px 0 -104px rgba(255,255,255, 0.06) , 113px -62px 0 -104px rgba(255,255,255, 0.279) , 45px 14px 0 -104px rgba(255,255,255, 0.101) , 109px -115px 0 -104px rgba(255,255,255, 0.012) , -30px 63px 0 -104px rgba(255,255,255, 0.062) , -108px -8px 0 -104px rgba(255,255,255, 0.729) , 46px 7px 0 -104px rgba(255,255,255, 0.504) , 8px -44px 0 -104px rgba(255,255,255, 0.806) , -41px -32px 0 -104px rgba(255,255,255, 0.56) , -114px 130px 0 -104px rgba(255,255,255, 0.182) , -110px 144px 0 -104px rgba(255,255,255, 0.437) , 80px -15px 0 -104px rgba(255,255,255, 0.646) , -80px 93px 0 -104px rgba(255,255,255, 0.78) , 50px -28px 0 -104px rgba(255,255,255, 0.92) , 64px -62px 0 -104px rgba(255,255,255, 0.534) , -118px -20px 0 -104px rgba(255,255,255, 0.006) , -79px -113px 0 -104px rgba(255,255,255, 0.864) , 53px -85px 0 -104px rgba(255,255,255, 0.795) , 136px -103px 0 -104px rgba(255,255,255, 0.161) , -85px -22px 0 -104px rgba(255,255,255, 0.012) , -109px -71px 0 -104px rgba(255,255,255, 0.853) , 33px 60px 0 -104px rgba(255,255,255, 0.497) , -73px 44px 0 -104px rgba(255,255,255, 0.694) , 71px -83px 0 -104px rgba(255,255,255, 0.622) , 132px -81px 0 -104px rgba(255,255,255, 0.644) , 62px -45px 0 -104px rgba(255,255,255, 0.703) , 118px 98px 0 -104px rgba(255,255,255, 0.619) , -121px -86px 0 -104px rgba(255,255,255, 0.477) , -2px 46px 0 -104px rgba(255,255,255, 0.008) , -134px -48px 0 -104px rgba(255,255,255, 0.687) , 92px 56px 0 -104px rgba(255,255,255, 0.539) , -69px -117px 0 -104px rgba(255,255,255, 0.799) , -22px -40px 0 -104px rgba(255,255,255, 0.301) , 96px -105px 0 -104px rgba(255,255,255, 0.281) , 93px -113px 0 -104px rgba(255,255,255, 0.507) , -134px 48px 0 -104px rgba(255,255,255, 0.071) , -39px 50px 0 -104px rgba(255,255,255, 0.81) , 11px -113px 0 -104px rgba(255,255,255, 0.414) , -57px 14px 0 -104px rgba(255,255,255, 0.309) , 79px -112px 0 -104px rgba(255,255,255, 0.371) , 117px 56px 0 -104px rgba(255,255,255, 0.392) , 33px -127px 0 -104px rgba(255,255,255, 0.859) , -110px -33px 0 -104px rgba(255,255,255, 0.626) , 115px 111px 0 -104px rgba(255,255,255, 0.791) , 11px -123px 0 -104px rgba(255,255,255, 0.764) , 105px 89px 0 -104px rgba(255,255,255, 0.611) , -120px 120px 0 -104px rgba(255,255,255, 0.856) , 76px 5px 0 -104px rgba(255,255,255, 0.934) , 93px 125px 0 -104px rgba(255,255,255, 0.798) , -111px 56px 0 -104px rgba(255,255,255, 0.726) , -56px 28px 0 -104px rgba(255,255,255, 0.904) , -36px 130px 0 -104px rgba(255,255,255, 0.529) , -28px -4px 0 -104px rgba(255,255,255, 0.759) , 126px -17px 0 -104px rgba(255,255,255, 0.997) , -5px 62px 0 -104px rgba(255,255,255, 0.121) , -65px -141px 0 -104px rgba(255,255,255, 0.937) , 4px 50px 0 -104px rgba(255,255,255, 0.187) , -10px -43px 0 -104px rgba(255,255,255, 0.241) , 33px 35px 0 -104px rgba(255,255,255, 0.976) , 20px -48px 0 -104px rgba(255,255,255, 0.274) , -28px -125px 0 -104px rgba(255,255,255, 0.616) , 132px -106px 0 -104px rgba(255,255,255, 0.253) , -56px -74px 0 -104px rgba(255,255,255, 0.303) , 71px -124px 0 -104px rgba(255,255,255, 0.088) , 19px 45px 0 -104px rgba(255,255,255, 0.059) , -23px -77px 0 -104px rgba(255,255,255, 0.743) , 67px 140px 0 -104px rgba(255,255,255, 0.042) , -39px -128px 0 -104px rgba(255,255,255, 0.886) , -100px -140px 0 -104px rgba(255,255,255, 0.194) , 46px -105px 0 -104px rgba(255,255,255, 0.942) , 119px -130px 0 -104px rgba(255,255,255, 0.36) , 27px -48px 0 -104px rgba(255,255,255, 0.285) , 10px 133px 0 -104px rgba(255,255,255, 0.57) , 1px -37px 0 -104px rgba(255,255,255, 0.828) , 61px -65px 0 -104px rgba(255,255,255, 0.982) , -144px 101px 0 -104px rgba(255,255,255, 0.26) , 24px -119px 0 -104px rgba(255,255,255, 0.689) , 76px 38px 0 -104px rgba(255,255,255, 0.151) , -5px -128px 0 -104px rgba(255,255,255, 0.777) , -68px -43px 0 -104px rgba(255,255,255, 0.065) , 1px -70px 0 -104px rgba(255,255,255, 0.063) , -27px 95px 0 -104px rgba(255,255,255, 0.483) , 109px -38px 0 -104px rgba(255,255,255, 0.772) , 54px -41px 0 -104px rgba(255,255,255, 0.196) , 120px -90px 0 -104px rgba(255,255,255, 0.489) , -118px 25px 0 -104px rgba(255,255,255, 0.33) , -84px 30px 0 -104px rgba(255,255,255, 0.795) , 92px 46px 0 -104px rgba(255,255,255, 0.801) , 24px -29px 0 -104px rgba(255,255,255, 0.509) , -6px 43px 0 -104px rgba(255,255,255, 0.199) , 102px -49px 0 -104px rgba(255,255,255, 0.877) , -144px 103px 0 -104px rgba(255,255,255, 0.286) , 118px 80px 0 -104px rgba(255,255,255, 0.624) , 32px 70px 0 -104px rgba(255,255,255, 0.952) , -89px -130px 0 -104px rgba(255,255,255, 0.023) , 130px 81px 0 -104px rgba(255,255,255, 0.701) , 108px 133px 0 -104px rgba(255,255,255, 0.722) , 9px -133px 0 -104px rgba(255,255,255, 0.6) , 144px -8px 0 -104px rgba(255,255,255, 0.251) , -13px -91px 0 -104px rgba(255,255,255, 0.075) , 48px 23px 0 -104px rgba(255,255,255, 0.818) , 29px -104px 0 -104px rgba(255,255,255, 0.371) , -104px -124px 0 -104px rgba(255,255,255, 0.932) , 113px -65px 0 -104px rgba(255,255,255, 0.217) , 92px -85px 0 -104px rgba(255,255,255, 0.386) , 18px 43px 0 -104px rgba(255,255,255, 0.755) , -54px -64px 0 -104px rgba(255,255,255, 0.052) , 101px 14px 0 -104px rgba(255,255,255, 0.566) , 52px -71px 0 -104px rgba(255,255,255, 0.472) , -142px -61px 0 -104px rgba(255,255,255, 0.793) , 120px 24px 0 -104px rgba(255,255,255, 0.728) , 49px 72px 0 -104px rgba(255,255,255, 0.623) , 113px 3px 0 -104px rgba(255,255,255, 0.47) , -128px 63px 0 -104px rgba(255,255,255, 0.407) , -128px 90px 0 -104px rgba(255,255,255, 0.587) , -4px -24px 0 -104px rgba(255,255,255, 0.363) , 68px 23px 0 -104px rgba(255,255,255, 0.773) , 96px -55px 0 -104px rgba(255,255,255, 0.795) , -127px -104px 0 -104px rgba(255,255,255, 0.4) , 111px -24px 0 -104px rgba(255,255,255, 0.649) , -39px -45px 0 -104px rgba(255,255,255, 0.921) , 9px 20px 0 -104px rgba(255,255,255, 0.852) , 76px -118px 0 -104px rgba(255,255,255, 0.924) , 33px 69px 0 -104px rgba(255,255,255, 0.536) , 46px 142px 0 -104px rgba(255,255,255, 0.197) , 62px 95px 0 -104px rgba(255,255,255, 0.764) , 39px -29px 0 -104px rgba(255,255,255, 0.16) , 62px -55px 0 -104px rgba(255,255,255, 0.863) , 43px -143px 0 -104px rgba(255,255,255, 0.952) , -21px 49px 0 -104px rgba(255,255,255, 0.02) , -36px 50px 0 -104px rgba(255,255,255, 0.167) , -28px -64px 0 -104px rgba(255,255,255, 0.067) , -66px 117px 0 -104px rgba(255,255,255, 0.258) , 137px -17px 0 -104px rgba(255,255,255, 0.245) , 102px -44px 0 -104px rgba(255,255,255, 0.488) , -136px -53px 0 -104px rgba(255,255,255, 0.525) , 115px 79px 0 -104px rgba(255,255,255, 0.639) , 129px 78px 0 -104px rgba(255,255,255, 0.562) , -41px 55px 0 -104px rgba(255,255,255, 0.57) , -90px 124px 0 -104px rgba(255,255,255, 0.861) , 12px 2px 0 -104px rgba(255,255,255, 0.979) , 30px 108px 0 -104px rgba(255,255,255, 0.234) , -80px 131px 0 -104px rgba(255,255,255, 0.49) , 128px -114px 0 -104px rgba(255,255,255, 0.181) , 22px 102px 0 -104px rgba(255,255,255, 0.099) , -41px 54px 0 -104px rgba(255,255,255, 0.92) , 49px 16px 0 -104px rgba(255,255,255, 0.626) , 142px 125px 0 -104px rgba(255,255,255, 0.674) , 69px 66px 0 -104px rgba(255,255,255, 0.61) , -112px -98px 0 -104px rgba(255,255,255, 0.297) , 1px 49px 0 -104px rgba(255,255,255, 0.572) , 60px 66px 0 -104px rgba(255,255,255, 0.983) , 111px -136px 0 -104px rgba(255,255,255, 0.532) , -71px -80px 0 -104px rgba(255,255,255, 0.037) , 6px 91px 0 -104px rgba(255,255,255, 0.749) , 35px -133px 0 -104px rgba(255,255,255, 0.436) , -94px -71px 0 -104px rgba(255,255,255, 0.221) , 139px 125px 0 -104px rgba(255,255,255, 0.637) , -47px 132px 0 -104px rgba(255,255,255, 0.648) , -43px 0px 0 -104px rgba(255,255,255, 0.974) , 9px 63px 0 -104px rgba(255,255,255, 0.452) , -46px 40px 0 -104px rgba(255,255,255, 0.45) , -10px -61px 0 -104px rgba(255,255,255, 0.353) , 25px -58px 0 -104px rgba(255,255,255, 0.281) , 3px -74px 0 -104px rgba(255,255,255, 0.603) , -28px -136px 0 -104px rgba(255,255,255, 0.029) , 44px 90px 0 -104px rgba(255,255,255, 0.924) , -79px 56px 0 -104px rgba(255,255,255, 0.851) , -106px -78px 0 -104px rgba(255,255,255, 0.227) , -99px 142px 0 -104px rgba(255,255,255, 0.801) , -32px -62px 0 -104px rgba(255,255,255, 0.055) , -94px -91px 0 -104px rgba(255,255,255, 0.042) , 45px 57px 0 -104px rgba(255,255,255, 0.737) , -51px 51px 0 -104px rgba(255,255,255, 0.239) , -63px 77px 0 -104px rgba(255,255,255, 0.995) , 82px 85px 0 -104px rgba(255,255,255, 0.997) , 43px -74px 0 -104px rgba(255,255,255, 0.093) , 112px -102px 0 -104px rgba(255,255,255, 0.287) , 53px 138px 0 -104px rgba(255,255,255, 0.304) , -98px -134px 0 -104px rgba(255,255,255, 0.719) , 83px 27px 0 -104px rgba(255,255,255, 0.201) , 131px -18px 0 -104px rgba(255,255,255, 0.219) , 128px -45px 0 -104px rgba(255,255,255, 0.237) , 42px -87px 0 -104px rgba(255,255,255, 0.976) , 48px -100px 0 -104px rgba(255,255,255, 0.746) , 123px 103px 0 -104px rgba(255,255,255, 0.341) , 126px -86px 0 -104px rgba(255,255,255, 0.433) , -97px 90px 0 -104px rgba(255,255,255, 0.375) , -15px -1px 0 -104px rgba(255,255,255, 0.4) , -95px -56px 0 -104px rgba(255,255,255, 0.286) , -122px 50px 0 -104px rgba(255,255,255, 0.379) , 89px 1px 0 -104px rgba(255,255,255, 0.454) , 28px -30px 0 -104px rgba(255,255,255, 0.782) , -115px 121px 0 -104px rgba(255,255,255, 0.773) , -116px 26px 0 -104px rgba(255,255,255, 0.415) , 39px 69px 0 -104px rgba(255,255,255, 0.191) , -32px -37px 0 -104px rgba(255,255,255, 0.969) , 131px 8px 0 -104px rgba(255,255,255, 0.382) , -4px -93px 0 -104px rgba(255,255,255, 0.619) , -81px 128px 0 -104px rgba(255,255,255, 0.915) , -129px -104px 0 -104px rgba(255,255,255, 0.816) , -19px 89px 0 -104px rgba(255,255,255, 0.146) , 44px 139px 0 -104px rgba(255,255,255, 0.469) , -53px 55px 0 -104px rgba(255,255,255, 0.471) , -51px 20px 0 -104px rgba(255,255,255, 0.359) , 145px 113px 0 -104px rgba(255,255,255, 0.703) , -40px 31px 0 -104px rgba(255,255,255, 0.387) , -79px -79px 0 -104px rgba(255,255,255, 0.772) , 83px -33px 0 -104px rgba(255,255,255, 0.233) , 12px -22px 0 -104px rgba(255,255,255, 0.381) , 92px 32px 0 -104px rgba(255,255,255, 0.966) , 99px 125px 0 -104px rgba(255,255,255, 0.689) , 114px 140px 0 -104px rgba(255,255,255, 0.745) , 103px -113px 0 -104px rgba(255,255,255, 0.907) , -96px -121px 0 -104px rgba(255,255,255, 0.037) , -5px -100px 0 -104px rgba(255,255,255, 0.413) , -47px 110px 0 -104px rgba(255,255,255, 0.086) , -64px -109px 0 -104px rgba(255,255,255, 0.075) , 100px -28px 0 -104px rgba(255,255,255, 0.583) , -10px 113px 0 -104px rgba(255,255,255, 0.609) , -78px 1px 0 -104px rgba(255,255,255, 0.559) , -81px 92px 0 -104px rgba(255,255,255, 0.728) , 56px 81px 0 -104px rgba(255,255,255, 0.271) , 105px 137px 0 -104px rgba(255,255,255, 0.334) , 20px 129px 0 -104px rgba(255,255,255, 0.566) , -16px -139px 0 -104px rgba(255,255,255, 0.809) , -79px 85px 0 -104px rgba(255,255,255, 0.992) , 144px -39px 0 -104px rgba(255,255,255, 0.487) , 94px -55px 0 -104px rgba(255,255,255, 0.82) , 39px 120px 0 -104px rgba(255,255,255, 0.927) , -39px 109px 0 -104px rgba(255,255,255, 0.276) , -43px -3px 0 -104px rgba(255,255,255, 0.027) , 97px -10px 0 -104px rgba(255,255,255, 0.501) , -129px 69px 0 -104px rgba(255,255,255, 0.029) , 17px -10px 0 -104px rgba(255,255,255, 0.889) , -15px -99px 0 -104px rgba(255,255,255, 0.1) , -2px 104px 0 -104px rgba(255,255,255, 0.389) , -39px -108px 0 -104px rgba(255,255,255, 0.468) , -86px 90px 0 -104px rgba(255,255,255, 0.268) , -65px 19px 0 -104px rgba(255,255,255, 0.317) , -44px 91px 0 -104px rgba(255,255,255, 0.225) , -48px -6px 0 -104px rgba(255,255,255, 0.675) , 23px -49px 0 -104px rgba(255,255,255, 0.071) , 54px 35px 0 -104px rgba(255,255,255, 0.479) , -63px -90px 0 -104px rgba(255,255,255, 0.299) , 37px -48px 0 -104px rgba(255,255,255, 0.434) , 74px 51px 0 -104px rgba(255,255,255, 0.208) , 106px -71px 0 -104px rgba(255,255,255, 0.122) , -108px 51px 0 -104px rgba(255,255,255, 0.89) , -134px 27px 0 -104px rgba(255,255,255, 0.065) , 51px -106px 0 -104px rgba(255,255,255, 0.454) , 15px -9px 0 -104px rgba(255,255,255, 0.077) , -13px 53px 0 -104px rgba(255,255,255, 0.083) , 20px -9px 0 -104px rgba(255,255,255, 0.48) , 12px 142px 0 -104px rgba(255,255,255, 0.97) , -20px -99px 0 -104px rgba(255,255,255, 0.89) , 143px -6px 0 -104px rgba(255,255,255, 0.638) , -59px -52px 0 -104px rgba(255,255,255, 0.166) , 101px -23px 0 -104px rgba(255,255,255, 0.946) , -5px 111px 0 -104px rgba(255,255,255, 0.027) , -97px -58px 0 -104px rgba(255,255,255, 0.544) , 25px 110px 0 -104px rgba(255,255,255, 0.539) , 6px -82px 0 -104px rgba(255,255,255, 0.135) , 16px 80px 0 -104px rgba(255,255,255, 0.887) , 112px 143px 0 -104px rgba(255,255,255, 0.102) , 134px -113px 0 -104px rgba(255,255,255, 0.565) , -50px 11px 0 -104px rgba(255,255,255, 0.157) , 90px -74px 0 -104px rgba(255,255,255, 0.059) , -142px 145px 0 -104px rgba(255,255,255, 0.014) , 63px 80px 0 -104px rgba(255,255,255, 0.347) , -91px 84px 0 -104px rgba(255,255,255, 0.737) , 97px 64px 0 -104px rgba(255,255,255, 0.946) , 37px -21px 0 -104px rgba(255,255,255, 0.582) , -126px 65px 0 -104px rgba(255,255,255, 0.978) , 62px -30px 0 -104px rgba(255,255,255, 0.452) , -29px -10px 0 -104px rgba(255,255,255, 0.789) , -134px -15px 0 -104px rgba(255,255,255, 0.758) , -100px -84px 0 -104px rgba(255,255,255, 0.489) , 39px 66px 0 -104px rgba(255,255,255, 0.318) , 21px -102px 0 -104px rgba(255,255,255, 0.973) , 13px -95px 0 -104px rgba(255,255,255, 0.702) , 29px -33px 0 -104px rgba(255,255,255, 0.912) , 2px -62px 0 -104px rgba(255,255,255, 0.99) , -123px 120px 0 -104px rgba(255,255,255, 0.79) , 118px -46px 0 -104px rgba(255,255,255, 0.744) , -60px 23px 0 -104px rgba(255,255,255, 0.276) , 44px 54px 0 -104px rgba(255,255,255, 0.114) , 144px -108px 0 -104px rgba(255,255,255, 0.737) , -11px -92px 0 -104px rgba(255,255,255, 0.38) , -100px -111px 0 -104px rgba(255,255,255, 0.095) , 7px 0px 0 -104px rgba(255,255,255, 0.393) , -35px -81px 0 -104px rgba(255,255,255, 0.947) , -93px -64px 0 -104px rgba(255,255,255, 0.11) , 10px -136px 0 -104px rgba(255,255,255, 0.843) , -104px -47px 0 -104px rgba(255,255,255, 0.54) , 122px 16px 0 -104px rgba(255,255,255, 0.583) , -67px 58px 0 -104px rgba(255,255,255, 0.281) , -76px 45px 0 -104px rgba(255,255,255, 0.867) , 37px -41px 0 -104px rgba(255,255,255, 0.533) , -7px 95px 0 -104px rgba(255,255,255, 0.515) , 112px -40px 0 -104px rgba(255,255,255, 0.858) , 142px -42px 0 -104px rgba(255,255,255, 0.712) , 48px -89px 0 -104px rgba(255,255,255, 0.531) , 74px -80px 0 -104px rgba(255,255,255, 0.861) , 74px -35px 0 -104px rgba(255,255,255, 0.166) , 69px -96px 0 -104px rgba(255,255,255, 0.09) , 91px -63px 0 -104px rgba(255,255,255, 0.853) , 76px -45px 0 -104px rgba(255,255,255, 0.49) , -80px 34px 0 -104px rgba(255,255,255, 0.212) , 115px 26px 0 -104px rgba(255,255,255, 0.383) , -83px -32px 0 -104px rgba(255,255,255, 0.515) , 24px -108px 0 -104px rgba(255,255,255, 0.815) , -17px 125px 0 -104px rgba(255,255,255, 0.834) , -72px 13px 0 -104px rgba(255,255,255, 0.751) , -120px 74px 0 -104px rgba(255,255,255, 0.219) , -18px -116px 0 -104px rgba(255,255,255, 0.225) , 5px 50px 0 -104px rgba(255,255,255, 0.931) , -122px 56px 0 -104px rgba(255,255,255, 0.49) , -32px -28px 0 -104px rgba(255,255,255, 0.257) , -110px -110px 0 -104px rgba(255,255,255, 0.344) , 127px 99px 0 -104px rgba(255,255,255, 0.148) , 19px -86px 0 -104px rgba(255,255,255, 0.501) , -101px 17px 0 -104px rgba(255,255,255, 0.756) , -84px -132px 0 -104px rgba(255,255,255, 0.006) , 142px -89px 0 -104px rgba(255,255,255, 0.39) , -117px 11px 0 -104px rgba(255,255,255, 0.584) , 133px 69px 0 -104px rgba(255,255,255, 0.185) , -104px 115px 0 -104px rgba(255,255,255, 0.959) , 9px -14px 0 -104px rgba(255,255,255, 0.428) , 98px 72px 0 -104px rgba(255,255,255, 0.404) , -53px 0px 0 -104px rgba(255,255,255, 0.142) , 122px 96px 0 -104px rgba(255,255,255, 0.191) , 83px -133px 0 -104px rgba(255,255,255, 0.519) , -107px -74px 0 -104px rgba(255,255,255, 0.835) , -99px 25px 0 -104px rgba(255,255,255, 0.747) , -20px 137px 0 -104px rgba(255,255,255, 0.177) , -138px 46px 0 -104px rgba(255,255,255, 0.611) , 52px -97px 0 -104px rgba(255,255,255, 0.97) , -7px -110px 0 -104px rgba(255,255,255, 0.699) , 25px 27px 0 -104px rgba(255,255,255, 0.793) , 73px 102px 0 -104px rgba(255,255,255, 0.867) , -69px -50px 0 -104px rgba(255,255,255, 0.087) , 16px 116px 0 -104px rgba(255,255,255, 0.941) , 37px -62px 0 -104px rgba(255,255,255, 0.073) , -62px 26px 0 -104px rgba(255,255,255, 0.912) , 81px -7px 0 -104px rgba(255,255,255, 0.147) , -121px 86px 0 -104px rgba(255,255,255, 0.617) , -66px 40px 0 -104px rgba(255,255,255, 0.389) , -82px 94px 0 -104px rgba(255,255,255, 0.991) , -110px -87px 0 -104px rgba(255,255,255, 0.647) , 123px 36px 0 -104px rgba(255,255,255, 0.98) , 26px 97px 0 -104px rgba(255,255,255, 0.56) , -85px 43px 0 -104px rgba(255,255,255, 0.325) , -66px 103px 0 -104px rgba(255,255,255, 0.113) , 58px 115px 0 -104px rgba(255,255,255, 0.422) , -111px -5px 0 -104px rgba(255,255,255, 0.608) , -3px -120px 0 -104px rgba(255,255,255, 0.385) , -33px 69px 0 -104px rgba(255,255,255, 0.322) , 16px -144px 0 -104px rgba(255,255,255, 0.866) , -129px -107px 0 -104px rgba(255,255,255, 0.379) , 38px -117px 0 -104px rgba(255,255,255, 0.548) , -58px 95px 0 -104px rgba(255,255,255, 0.875);
}

.pluto {
  height: 780px;
  width: 780px;
  margin-top: -450px;
  margin-left: -320px;
  -webkit-animation: orb 7439.7074054575s linear infinite;
          animation: orb 7439.7074054575s linear infinite;
}
.pluto:before {
  height: 3px;
  width: 3px;
  background: #fff;
  margin-top: -1.5px;
  margin-left: -1.5px;
}

.hide {
  display: none;
}

.links {
  margin-top: 5px !important;
  font-size: 1em !important;
}

@-webkit-keyframes orb {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(-360deg);
  }
}

@keyframes orb {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(-360deg);
  }
}
</style>
