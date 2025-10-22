<template>
<!-- 官網封面(太陽系) -->
  <div class="planet-wrapper bg1">
    <!-- 文宣 -->
    <!-- <div
      style="width: 100%;position: absolute; justify-content: center;color: #ffffffd0; display: flex; top: 100px; font-size: 20px;">
      探索銀河，觸摸來自宇宙的光與夢</div> -->
    <!-- 左邊Siderbar -->
    <input class='planet9' id='pluto' name='planet' type='radio'>
    <label class='pluto menu' for='pluto'>
      <div class='preview'></div>
      <div class='info'>
        <h2>
          <div class='pip'></div>
          Pluto 冥王星
        </h2>
        <h3>39.5 AU</h3>
      </div>
    </label>

    <input class='planet8' id='neptune' name='planet' type='radio'>
    <label class='neptune menu' for='neptune'>
      <div class='preview'></div>
      <div class='info'>
        <h2>
          <div class='pip'></div>
          Neptune 海王星
        </h2>
        <h3>30.06 AU</h3>
      </div>
    </label>

    <input class='planet7' id='uranus' name='planet' type='radio'>
    <label class='uranus menu' for='uranus'>
      <div class='preview'></div>
      <div class='info'>
        <h2>
          <div class='pip'></div>
          Uranus 天王星
        </h2>
        <h3>19.18 AU</h3>
      </div>
    </label>

    <input class='planet6' id='saturn' name='planet' type='radio'>
    <label class='saturn menu' for='saturn'>
      <div class='preview'></div>
      <div class='info'>
        <h2>
          <div class='pip'></div>
          Saturn 土星
        </h2>
        <h3>9.539 AU</h3>
      </div>
    </label>

    <input class='planet5' id='jupiter' name='planet' type='radio'>
    <label class='jupiter menu' for='jupiter'>
      <div class='preview'></div>
      <div class='info'>
        <h2>
          <div class='pip'></div>
          Jupiter 木星
        </h2>
        <h3>5.203 AU</h3>
      </div>
    </label>

    <input checked='checked' class='planet4' id='mars' name='planet' type='radio'>
    <label class='menu mars' for='mars'>
      <div class='preview'></div>
      <div class='info'>
        <h2>
          <div class='pip'></div>
          Mars 火星
        </h2>
        <h3>1.524 AU</h3>
      </div>
    </label>

    <input checked='checked' class='planet3' id='earth' name='planet' type='radio'>
    <label class='menu earth' for='earth'>
      <div class='preview'></div>
      <div class='info'>
        <h2>
          <div class='pip'></div>
          Earth 地球
        </h2>
        <h3>1 AU</h3>
      </div>
    </label>

    <input checked='checked' class='planet2' id='venus' name='planet' type='radio'>
    <label class='menu venus' for='venus'>
      <div class='preview'></div>
      <div class='info'>
        <h2>
          <div class='pip'></div>
          Venus 金星
        </h2>
        <h3>0.723 AU</h3>
      </div>
    </label>

    <input checked='checked' class='planet1' id='mercury' name='planet' type='radio'>
    <label class='menu mercury' for='mercury'>
      <div class='preview'></div>
      <div class='info'>
        <h2>
          <div class='pip'></div>
          Mercury 水星
        </h2>
        <h3>0.39 AU</h3>
      </div>
    </label>

    <!-- 中間星球 -->
    <div class='solar'>
      <div class='solar_systm'>
        <div class='planet mercury'>
          <div class='planet_description mercury'>
            <h2>Planet</h2>
            <h1>水星</h1>
            <p style="font-size: 14px;">
              水星是距太陽最近、八大行星中最小的行星，表面坑洞密布，類似月球，主要由隕石撞擊形成。它核心為金屬，因此密度高但無法保留大氣。由於靠近太陽，日夜溫差極大，白天可達430℃，夜晚則降至-170℃。</p>
          </div>
          <div class='overlay'></div>
        </div>
      </div>
      <div class='solar_systm'>
        <div class='planet venus'>
          <div class='planet_description venus'>
            <h2>Planet</h2>
            <h1>金星</h1>
            <p style="font-size: 14px;">
              金星是太陽系中最熱的行星，雖然它不是離太陽最近的，但濃密的二氧化碳雲層造成強烈溫室效應，使表面溫度高達480℃。它自轉非常緩慢，一圈需要243個地球日，但公轉僅225天。</p>
          </div>
          <div class='overlay'></div>
        </div>
      </div>
      <div class='solar_systm'>
        <div class='planet earth'>
          <div class='moon moon'>
            <h3>Moon</h3>
            <h2>月球</h2>
          </div>
          <div class='trajectory m'></div>
          <div class='planet_description earth'>
            <h2>Planet</h2>
            <h1>地球</h1>
            <p style="font-size: 14px;">
              地球是太陽系中唯一適合生命的行星，表面約71%被水覆蓋，擁有多樣的氣候和生態系統。直徑約12,742公里，穩定的大氣層提供氧氣，平均溫度約15℃，自轉24小時、公轉365天。</p>
          </div>
          <div class='overlay'></div>
        </div>
      </div>
      <div class='solar_systm'>
        <div class='planet mars'>
          <div class='moon deimos'>
            <h3>Moon</h3>
            <h2>火衛二</h2>
          </div>
          <div class='trajectory d'></div>
          <div class='moon phoebos'>
            <h3>Moon</h3>
            <h2>火衛一</h2>
          </div>
          <div class='trajectory p'></div>
          <div class='planet_description mars'>
            <h2>Planet</h2>
            <h1>火星</h1>
            <p style="font-size: 14px;">
              火星因表面覆蓋鐵氧化物而呈紅色，又稱「紅色星球」。火星自轉一圈約24小時37分鐘，公轉一圈約687天，表面溫度從20℃到-140℃不等。科學家對火星持續探索，希望找到生命存在的證據。</p>
          </div>
          <div class='overlay'></div>
        </div>
      </div>
      <div class='solar_systm'>
        <div class='planet jupiter'>
          <div class='moon lo'>
            <h3>Moon</h3>
            <h2>木衛一</h2>
          </div>
          <div class='moon europa'>
            <h3>Moon</h3>
            <h2>木衛二</h2>
          </div>
          <div class='moon ganymede'>
            <h3>Moon</h3>
            <h2>木衛三</h2>
          </div>
          <div class='trajectory lop'></div>
          <div class='trajectory eu'></div>
          <div class='trajectory ga'></div>
          <div class='planet_description jupiter'>
            <h2>Planet</h2>
            <h1>木星</h1>
            <p style="font-size: 14px;">
              木星是太陽系中最大且最重的行星，自轉速度極快，只需不到10小時就自轉一圈。它表面有明顯的雲帶和持續數百年的大紅斑風暴，擁有強大的引力，可保護內側行星免受小天體撞擊。</p>
          </div>
          <div class='overlay'></div>
        </div>
      </div>
      <div class='solar_systm'>
        <div class='planet saturn'>
          <div class='moon titan'>
            <h3>Moon</h3>
            <h2>土衛六</h2>
          </div>
          <div class='moon dione'>
            <h3>Moon</h3>
            <h2>土衛四</h2>
          </div>
          <div class='moon enceladus'>
            <h3>Moon</h3>
            <h2>土衛二</h2>
          </div>
          <div class='trajectory ti'></div>
          <div class='trajectory di'></div>
          <div class='trajectory enc'></div>
          <div class='planet_description saturn'>
            <h2>Planet</h2>
            <h1>土星</h1>
            <p style="font-size: 14px;">
              土星是太陽系第二大行星，以壯觀的冰岩環聞名。它自轉快速，約10.5小時一圈，公轉約29年，表面溫度約-176℃。土星有多顆衛星，其中最大的是土衛六，表面有液態甲烷湖，是探索外星生命的重點目標。</p>
          </div>
          <div class='overlay'></div>
        </div>
      </div>
      <div class='solar_systm'>
        <div class='planet uranus'>
          <div class='moon miranda'>
            <h3>Moon</h3>
            <h2>天衛五</h2>
          </div>
          <div class='moon ariel'>
            <h3>Moon</h3>
            <h2>天衛一</h2>
          </div>
          <div class='moon umbriel'>
            <h3>Moon</h3>
            <h2>天衛二</h2>
          </div>
          <div class='trajectory mir'></div>
          <div class='trajectory ari'></div>
          <div class='trajectory umb'></div>
          <div class='planet_description uranus'>
            <h2>Planet</h2>
            <h1>天王星</h1>
            <p style="font-size: 14px;">
              天王星因其自轉軸幾乎水平，像滾動的球一樣，導致季節變化異常。它的表面呈藍色，主要因大氣中含有大量甲烷。天王星自轉一圈約17.2小時，公轉一圈約需84年，最低溫可達攝氏-224℃。</p>
          </div>
          <div class='overlay'></div>
        </div>
      </div>
      <div class='solar_systm'>
        <div class='planet neptune'>
          <div class='moon triton'>
            <h3>Moon</h3>
            <h2>海衛一</h2>
          </div>
          <div class='moon proteus'>
            <h3>Moon</h3>
            <h2>海衛八</h2>
          </div>
          <div class='moon nereid'>
            <h3>Moon</h3>
            <h2>海衛二</h2>
          </div>
          <div class='trajectory tri'></div>
          <div class='trajectory pro'></div>
          <div class='trajectory ner'></div>
          <div class='planet_description neptune'>
            <h2>Planet</h2>
            <h1>海王星</h1>
            <p style="font-size: 14px;">
              海王星是距太陽最遠的行星，表面溫度約-201℃，呈藍色因含甲烷。自轉16小時，公轉247.7年，風速可達每小時2100公里。其最大衛星特里頓逆行自轉，方向與海王星相反。</p>
          </div>
          <div class='overlay'></div>
        </div>
      </div>
      <div class='solar_systm'>
        <div class='planet pluto'>
          <div class='planet_description pluto'>
            <h2>Dwarf planet</h2>
            <h1>冥王星</h1>
            <p style="font-size: 14px;">冥王星是太陽系中著名的矮行星，曾被列為第九顆行星。它的表面主要由冰和岩石組成，溫度極低。冥王星自轉一圈約需6.4天，公轉一圈則需約248年。</p>
          </div>
          <div class='overlay'></div>
        </div>
      </div>
    </div>

    <!-- <span class="position-absolute bottom-0 end-0 me-3 mb-2 fs-6" style="color: #919090;">Modified from Jamie Coulter
    </span> -->
    <canvas id="canvas"></canvas>
  </div>
</template>

<script>
import { onMounted } from 'vue';

export default {
  name: 'HomePage',
  setup(){
    onMounted(() => {
       // 預設選中地球
        const earthRadio = document.getElementById("earth");
        if (earthRadio) earthRadio.checked = true;

        let animationStarted = false;

        function Star(id, x, y) {
          this.id = id;
          this.x = x;
          this.y = y;
          this.r = Math.floor(Math.random() * 2) + 1;
          var alpha = (Math.floor(Math.random() * 15) + 1) / 10 / 2;
          // 隨機生成顏色
          var colors = [
            "255,255,255",
            "165,131,153",
            "217,171,210"
          ];

          var randColor = colors[Math.floor(Math.random() * colors.length)];
          this.color = "rgba(" + randColor + "," + alpha + ")";
        }

        Star.prototype.draw = function () {
          ctx.fillStyle = this.color;
          ctx.shadowBlur = this.r * 2;
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.r, 0, 2 * Math.PI, false);
          ctx.closePath();
          ctx.fill();
        }

        Star.prototype.move = function () {
          this.y -= .15 + 0 / 100;
          if (this.y <= -10) this.y = HEIGHT + 10;
          this.draw();
        }

        function Dot(id, x, y) {
          this.id = id;
          this.x = x;
          this.y = y;
          this.r = Math.floor(Math.random() * 2) + 1;
          this.maxLinks = 2;
          this.speed = .5;
          this.a = .5;
          this.aReduction = .005;
          this.color = "rgba(255,255,255," + this.a + ")";
          this.linkColor = "rgba(255,255,255," + this.a / 4 + ")";
          this.dir = Math.floor(Math.random() * 140) + 200;
        }

        Dot.prototype.draw = function () {
          ctx.fillStyle = this.color;
          ctx.shadowBlur = this.r * 2;
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.r, 0, 2 * Math.PI, false);
          ctx.closePath();
          ctx.fill();
        }

        Dot.prototype.link = function () {
          if (this.id == 0) return;
          var previousDot1 = getPreviousDot(this.id, 1);
          var previousDot2 = getPreviousDot(this.id, 2);
          var previousDot3 = getPreviousDot(this.id, 3);
          if (!previousDot1) return;
          ctx.strokeStyle = this.linkColor;
          ctx.moveTo(previousDot1.x, previousDot1.y);
          ctx.beginPath();
          ctx.lineTo(this.x, this.y);
          if (previousDot2 != false) ctx.lineTo(previousDot2.x, previousDot2.y);
          if (previousDot3 != false) ctx.lineTo(previousDot3.x, previousDot3.y);
          ctx.stroke();
          ctx.closePath();
        }

        function getPreviousDot(id, stepback) {
          if (id == 0 || id - stepback < 0) return false;
          if (typeof dots[id - stepback] != "undefined") return dots[id - stepback];
          else return false;//getPreviousDot(id - stepback);
        }

        Dot.prototype.move = function () {
          this.a -= this.aReduction;
          if (this.a <= 0) {
            this.die();
            return
          }
          this.color = "rgba(255,255,255," + this.a + ")";
          this.linkColor = "rgba(255,255,255," + this.a / 4 + ")";
          this.x = this.x + Math.cos(degToRad(this.dir)) * (this.speed + 0 / 100),
            this.y = this.y + Math.sin(degToRad(this.dir)) * (this.speed + 0 / 100);

          this.draw();
          this.link();
        }

        Dot.prototype.die = function () {
          dots[this.id] = null;
          delete dots[this.id];
        }

        var mouseStar = {
          x: 0,
          y: 0,
          r: 3,
          color: "rgba(255,255,255,1)"
        };


        var canvas = document.getElementById('canvas'),
          ctx = canvas.getContext('2d'),
          WIDTH,
          HEIGHT,
          mouseMoving = false,
          mouseMoveChecker,
          mouseX,
          mouseY,
          stars = [],
          initStarsPopulation = 150,
          dots = [];

        setCanvasSize();
        init();

        // 視窗大小變動時，自動更新 canvas 尺寸並重新初始化星空
        window.addEventListener("resize", function () {
          setCanvasSize();
          init();
        });

        function setCanvasSize() {
          WIDTH = document.documentElement.clientWidth,
            HEIGHT = document.documentElement.clientHeight;

          canvas.setAttribute("width", WIDTH);
          canvas.setAttribute("height", HEIGHT);
        }

        function init() {
          ctx.strokeStyle = "white";
          ctx.shadowColor = "white";
          for (var i = 0; i < initStarsPopulation; i++) {
            stars[i] = new Star(i, Math.floor(Math.random() * WIDTH), Math.floor(Math.random() * HEIGHT));
            //stars[i].draw();
          }
          ctx.shadowBlur = 0;
          // 只在第一次呼叫 init() 時啟動動畫
          if (!animationStarted) {
            animate();
            animationStarted = true;
          }
        }

        function animate() {
          ctx.clearRect(0, 0, WIDTH, HEIGHT);

          for (let star of stars) {
            if (!star) continue;   // 若 star 為 null 或 undefined 就跳過
            star.move();
          }

          for (let dot of dots) {
            if (!dot) continue;    // 若 dot 為 null 或 undefined 就跳過
            dot.move();
          }
          drawIfMouseMoving();
          requestAnimationFrame(animate);

          // 畫恆亮星星
          ctx.fillStyle = mouseStar.color;
          ctx.shadowBlur = mouseStar.r * 2;
          ctx.beginPath();
          ctx.arc(mouseStar.x, mouseStar.y, mouseStar.r, 0, 2 * Math.PI);
          ctx.closePath();
          ctx.fill();
        }

        window.onmousemove = function (e) {
          mouseMoving = true;
          var rect = canvas.getBoundingClientRect(); // 取得 canvas 在頁面的位置
          mouseX = e.clientX - rect.left;  // 調整成相對 canvas 的 X
          mouseY = e.clientY - rect.top;   // 調整成相對 canvas 的 Y

          mouseStar.x = mouseX;
          mouseStar.y = mouseY;

          clearInterval(mouseMoveChecker);
          mouseMoveChecker = setTimeout(function () {
            mouseMoving = false;
          }, 100);
        }


        function drawIfMouseMoving() {
          if (!mouseMoving) return;

          if (dots.length == 0) {
            dots[0] = new Dot(0, mouseX, mouseY);
            dots[0].draw();
            return;
          }

          // 隨機 50% 機率生成 dot
          if (Math.random() < 0.6) return;

          var xVariation = Math.random() > .5 ? -1 : 1;
          xVariation = xVariation * Math.floor(Math.random() * 50) + 1;
          var yVariation = Math.random() > .5 ? -1 : 1;
          yVariation = yVariation * Math.floor(Math.random() * 50) + 1;
          dots[dots.length] = new Dot(dots.length, mouseX + xVariation, mouseY + yVariation);
          dots[dots.length - 1].draw();
        }
        //setInterval(drawIfMouseMoving, 17);

        function degToRad(deg) {
          return deg * (Math.PI / 180);
        }
        })
      }
    }
  </script>

<style scoped>
/* 只針對這個 wrapper 內的元素覆蓋 box-sizing */
    .planet-wrapper,
    .planet-wrapper *,
    .planet-wrapper *::before,
    .planet-wrapper *::after {
      box-sizing: content-box;
      /* 或你想要的設定 */
    }

    .planet-wrapper {
      min-height: 100vh;
      display: flex;
      flex-direction: row;
      /* 左右排列 */
      align-items: flex-start;
      /* 左右間距 */
      display: flex;
      align-items: flex-start;
      /* 新增兩行 */
      position: relative;
      /* 必須給相對定位，讓內部絕對定位以此為參考 */
      overflow: hidden;
      /* 超出 wrapper 的部分隱藏，不會擠到後面 */
    }

    .menu {
      display: flex !important;
      /* 啟用 flex 排版 */
      align-items: center !important;
      /* 垂直置中對齊 */
      gap: 30px !important;
      /* 兩區塊間距 */
    }

    .menu .preview {
      width: 40px !important;
      height: 40px !important;
      filter: brightness(1.1) !important;
    }

    .planet {
      filter: brightness(1.2) !important;
    }

    body .solar_systm .planet_description h1 {
      font-weight: 300;
    }
</style>
