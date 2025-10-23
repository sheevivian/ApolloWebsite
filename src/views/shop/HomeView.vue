<script setup>
  import ShopCategory from '@/components/ShopCategory.vue';
</script>

<template>
  <main>
    <ShopCategory/>
    <div id="carouselExampleIndicators" class="carousel slide custom-carousel mx-auto">
      <div class="carousel-indicators">
        <button type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide-to="0" class="active" aria-current="true" aria-label="Slide 1"></button>
        <button type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide-to="1" aria-label="Slide 2"></button>
        <button type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide-to="2" aria-label="Slide 3"></button>
      </div>
      <div class="carousel-inner">
        <div class="carousel-item active">
          <img src="https://images.unsplash.com/photo-1464802686167-b939a6910659" class="d-block w-100" alt="...">
        </div>
        <div class="carousel-item">
          <img src="https://images.unsplash.com/photo-1610296669228-602fa827fc1f" class="d-block w-100" alt="...">
        </div>
        <div class="carousel-item">
          <img src="https://plus.unsplash.com/premium_photo-1685697414658-ba6e19f7b308" class="d-block w-100" alt="...">
        </div>
      </div>
      <button class="carousel-control-prev" type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide="prev">
        <span class="carousel-control-prev-icon" aria-hidden="true"></span>
        <span class="visually-hidden">Previous</span>
      </button>
      <button class="carousel-control-next" type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide="next">
        <span class="carousel-control-next-icon" aria-hidden="true"></span>
        <span class="visually-hidden">Next</span>
      </button>
    </div>

    <div class="container">
      <!-- 新品上市 -->
      <div class="displayItem">
        <h3 class="fs-3 title-style">
          <span class="deco_block me-3"></span>新品上市
        </h3>
        <div class="d-flex flex-row gap-3">
          <div class="d-flex flex-column">
            <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 200px; height: 200px; object-fit: cover; border-radius: 15px;">
            <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
            <div class="price ms-auto">
              <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
              <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
              <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
            </div>
          </div>
          <div class="d-flex flex-column">
            <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 200px; height: 200px; object-fit: cover; border-radius: 15px;">
            <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
            <div class="price ms-auto">
              <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
              <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
              <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
            </div>
          </div>
          <div class="d-flex flex-column">
            <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 200px; height: 200px; object-fit: cover; border-radius: 15px;">
            <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
            <div class="price ms-auto">
              <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
              <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
              <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
            </div>
          </div>
          <div class="d-flex flex-column">
            <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 200px; height: 200px; object-fit: cover; border-radius: 15px;">
            <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
            <div class="price ms-auto">
              <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
              <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
              <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
            </div>
          </div>
          <div class="d-flex flex-column">
            <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 200px; height: 200px; object-fit: cover; border-radius: 15px;">
            <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
            <div class="price ms-auto">
              <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
              <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
              <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
            </div>
          </div>
          <div class="d-flex flex-column">
            <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 200px; height: 200px; object-fit: cover; border-radius: 15px;">
            <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
            <div class="price ms-auto">
              <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
              <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
              <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 熱銷排行榜 -->
      <div class="displayItem">
        <h3 class="fs-3 title-style">
          <span class="deco_block me-3"></span>熱銷排行榜
        </h3>
        <div id="multiCarousel" class="carousel slide hotsale" data-bs-ride="carousel">
          <div class="carousel-inner carousel-box">
            <!-- 第1頁 -->
            <div class="carousel-item active">
              <div class="d-flex justify-content-center gap-3 flex-wrap">
                <!-- 卡片1～5 -->
                <div class="d-flex flex-column position-relative bg-white p-3" style="width: 232px; border-radius: 15px;">
                  <div class="medal position-absolute top-0 start-0 rounded-circle m-2 text-center"><span class="medal-number">1</span></div>
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width:200px; height:200px; object-fit:cover; border-top-left-radius: 50px; border-top-right-radius: 50px; border-bottom-left-radius: none; border-bottom-right-radius: none;">
                  <div class="d-flex flex-column pt-1 px-2">
                    <span class="text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                    <div class="price me-2 ms-auto">
                      <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                      <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                      <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                    </div>
                  </div>
                </div>
                <div class="d-flex flex-column position-relative bg-white p-3" style="width: 232px; border-radius: 15px;">
                  <div class="medal position-absolute top-0 start-0 rounded-circle m-2 text-center"><span class="medal-number">2</span></div>
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width:200px; height:200px; object-fit:cover; border-top-left-radius: 50px; border-top-right-radius: 50px; border-bottom-left-radius: none; border-bottom-right-radius: none;">
                  <div class="d-flex flex-column pt-1 px-2">
                    <span class="text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                    <div class="price me-2 ms-auto">
                      <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                      <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                      <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                    </div>
                  </div>
                </div>
                <div class="d-flex flex-column position-relative bg-white p-3" style="width: 232px; border-radius: 15px;">
                  <div class="medal position-absolute top-0 start-0 rounded-circle m-2 text-center"><span class="medal-number">3</span></div>
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width:200px; height:200px; object-fit:cover; border-top-left-radius: 50px; border-top-right-radius: 50px; border-bottom-left-radius: none; border-bottom-right-radius: none;">
                  <div class="d-flex flex-column pt-1 px-2">
                    <span class="text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                    <div class="price me-2 ms-auto">
                      <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                      <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                      <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                    </div>
                  </div>
                </div>
                <div class="d-flex flex-column position-relative bg-white p-3" style="width: 232px; border-radius: 15px;">
                  <div class="medal position-absolute top-0 start-0 rounded-circle m-2 text-center"><span class="medal-number">4</span></div>
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width:200px; height:200px; object-fit:cover; border-top-left-radius: 50px; border-top-right-radius: 50px; border-bottom-left-radius: none; border-bottom-right-radius: none;">
                  <div class="d-flex flex-column pt-1 px-2">
                    <span class="text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                    <div class="price me-2 ms-auto">
                      <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                      <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                      <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                    </div>
                  </div>
                </div>
                <div class="d-flex flex-column position-relative bg-white p-3" style="width: 232px; border-radius: 15px;">
                  <div class="medal position-absolute top-0 start-0 rounded-circle m-2 text-center"><span class="medal-number">5</span></div>
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width:200px; height:200px; object-fit:cover; border-top-left-radius: 50px; border-top-right-radius: 50px; border-bottom-left-radius: none; border-bottom-right-radius: none;">
                  <div class="d-flex flex-column pt-1 px-2">
                    <span class="text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                    <div class="price me-2 ms-auto">
                      <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                      <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                      <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <!-- 第2頁（6～10） -->
            <div class="carousel-item">
              <div class="d-flex justify-content-center gap-3 flex-wrap">
                <!-- 卡片6～10 -->
                <div class="d-flex flex-column position-relative bg-white p-3" style="width: 232px; border-radius: 15px;">
                  <div class="medal position-absolute top-0 start-0 rounded-circle m-2 text-center"><span class="medal-number">6</span></div>
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width:200px; height:200px; object-fit:cover; border-top-left-radius: 50px; border-top-right-radius: 50px; border-bottom-left-radius: none; border-bottom-right-radius: none;">
                  <div class="d-flex flex-column pt-1 px-2">
                    <span class="text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                    <div class="price me-2 ms-auto">
                      <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                      <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                      <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                    </div>
                  </div>
                </div>
                <div class="d-flex flex-column position-relative bg-white p-3" style="width: 232px; border-radius: 15px;">
                  <div class="medal position-absolute top-0 start-0 rounded-circle m-2 text-center"><span class="medal-number">7</span></div>
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width:200px; height:200px; object-fit:cover; border-top-left-radius: 50px; border-top-right-radius: 50px; border-bottom-left-radius: none; border-bottom-right-radius: none;">
                  <div class="d-flex flex-column pt-1 px-2">
                    <span class="text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                    <div class="price me-2 ms-auto">
                      <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                      <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                      <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                    </div>
                  </div>
                </div>
                <div class="d-flex flex-column position-relative bg-white p-3" style="width: 232px; border-radius: 15px;">
                  <div class="medal position-absolute top-0 start-0 rounded-circle m-2 text-center"><span class="medal-number">8</span></div>
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width:200px; height:200px; object-fit:cover; border-top-left-radius: 50px; border-top-right-radius: 50px; border-bottom-left-radius: none; border-bottom-right-radius: none;">
                  <div class="d-flex flex-column pt-1 px-2">
                    <span class="text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                    <div class="price me-2 ms-auto">
                      <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                      <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                      <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                    </div>
                  </div>
                </div>
                <div class="d-flex flex-column position-relative bg-white p-3" style="width: 232px; border-radius: 15px;">
                  <div class="medal position-absolute top-0 start-0 rounded-circle m-2 text-center"><span class="medal-number">9</span></div>
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width:200px; height:200px; object-fit:cover; border-top-left-radius: 50px; border-top-right-radius: 50px; border-bottom-left-radius: none; border-bottom-right-radius: none;">
                  <div class="d-flex flex-column pt-1 px-2">
                    <span class="text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                    <div class="price me-2 ms-auto">
                      <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                      <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                      <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                    </div>
                  </div>
                </div>
                <div class="d-flex flex-column position-relative bg-white p-3" style="width: 232px; border-radius: 15px;">
                  <div class="medal position-absolute top-0 start-0 rounded-circle m-2 text-center"><span class="medal-number">10</span></div>
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width:200px; height:200px; object-fit:cover; border-top-left-radius: 50px; border-top-right-radius: 50px; border-bottom-left-radius: none; border-bottom-right-radius: none;">
                  <div class="d-flex flex-column pt-1 px-2">
                    <span class="text-limit-2" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                    <div class="price me-2 ms-auto">
                      <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                      <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                      <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- 左右切換按鈕 -->
          <button class="carousel-control-prev justify-content-start ms-2" type="button" data-bs-target="#multiCarousel" data-bs-slide="prev">
            <span class="carousel-control-prev-icon"></span>
          </button>
          <button class="carousel-control-next justify-content-end me-2" type="button" data-bs-target="#multiCarousel" data-bs-slide="next">
            <span class="carousel-control-next-icon"></span>
          </button>
        </div>
      </div>

      <!-- 主題+限定 -->
      <div class="row displayItem">
        <!-- 主題活動 -->
        <div class="col">
          <div class="d-flex flex-row">
            <h3 class="fs-3 title-style">
              <span class="deco_block me-3"></span>主題推薦
            </h3>
            <ul class="theme-tab nav nav-pills nav-fill ms-auto pe-4">
              <li class="nav-item">
                <a class="nav-link active" data-bs-toggle="tab" href="#themeA">望遠鏡85折</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" data-bs-toggle="tab" href="#themeB">天蠍生日慶</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" data-bs-toggle="tab" href="#themeC">交換禮物選</a>
              </li>
            </ul>
          </div>
          <div class="tab-content pe-4">
            <div class="tab-pane fade show active" id="themeA">
              <div class="d-flex justify-content-center">
                <img src="https://picsum.photos/200" alt="" style="width: 580px; height: 270px; object-fit: cover; border-radius: 15px;">
              </div>
              <div class="d-flex justify-content-center align-items-center mt-3 gap-3">
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="tab-pane fade" id="themeB">
                            <div class="d-flex justify-content-center">
                <img src="https://picsum.photos/200" alt="" style="width: 580px; height: 270px; object-fit: cover; border-radius: 15px;">
              </div>
              <div class="d-flex justify-content-center align-items-center mt-3 gap-3">
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="tab-pane fade" id="themeC">
                            <div class="d-flex justify-content-center">
                <img src="https://picsum.photos/200" alt="" style="width: 580px; height: 270px; object-fit: cover; border-radius: 15px;">
              </div>
              <div class="d-flex justify-content-center align-items-center mt-3 gap-3">
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- 阿波羅限定 -->
        <div class="col">
          <h3 class="fs-3 title-style">
            <span class="deco_block me-3"></span>阿波羅限定
          </h3>
          <div class="d-flex flex-row gap-3 py-2 ps-2 pe-3" style="border: 2px solid #733DB1; border-radius: 20px; box-shadow: 8px 8px 0px 0px rgb(174 151 199 / 0.6);">
            <img src="https://picsum.photos/200" alt="" style="width: 150px; height: 150px; object-fit: cover; border-radius: 15px;">
            <div>
              <span class="text-limit-1" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例我是範例我是範例我是範例我是範例我是範例我是範例</span>
              <p class="text-limit-3 pt-1 mb-0">
                喚醒知識探索欲的STUDY HOLIC知識狂熱系列，以「學習」為主題，激發對未知世界的好奇心！喚醒知識探索欲的STUDY HOLIC知識狂熱系列，以「學習」為主題，激發對未知世界的好奇心！喚醒知識探索欲的STUDY HOLIC知識狂熱系列，以「學習」為主題，激發對未知世界的好奇心！
              </p>
              <div class="d-flex justify-content-end align-items-center mt-2 gap-1">
                <span class="fs-4 fw-bold" style="color: #FF5449">獨家價格</span>
                <div class="p-1 d-flex justify-content-center align-items-end rounded-pill" style="background-color: #FF5449; width: 120px;">
                  <span class="me-2" style="font-size: 16px; color: #FFDAD6; text-decoration: line-through;">$300</span>
                  <div class="d-flex align-items-end">
                    <span style="font-size: 16px; color: #FFFFFF; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FFFFFF; font-weight: bolder; line-height: 1;">270</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="d-flex flex-row gap-3 mt-4 py-2 ps-3 pe-2" style="border: 2px solid #733DB1; border-radius: 20px; box-shadow: 8px 8px 0px 0px rgb(174 151 199 / 0.6);">
            <div>
              <span class="text-limit-1" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例</span>
              <p class="text-limit-3 pt-1 mb-0">
                喚醒知識探索欲的STUDY HOLIC知識狂熱系列，以「學習」為主題，激發對未知世界的好奇心！
              </p>
              <div class="d-flex justify-content-start align-items-center mt-2 gap-1">
                <span class="fs-4 fw-bold" style="color: #FF5449">獨家價格</span>
                <div class="p-1 d-flex justify-content-center align-items-end rounded-pill" style="background-color: #FF5449; width: 120px;">
                  <span class="me-2" style="font-size: 16px; color: #FFDAD6; text-decoration: line-through;">$300</span>
                  <div class="d-flex align-items-end">
                    <span style="font-size: 16px; color: #FFFFFF; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FFFFFF; font-weight: bolder; line-height: 1;">270</span>
                  </div>
                </div>
              </div>
            </div>
            <img src="https://picsum.photos/200" alt="" style="width: 150px; height: 150px; object-fit: cover; border-radius: 15px;">
          </div>
          <div class="d-flex flex-row gap-2 mt-4 py-2 ps-2 pe-3" style="border: 2px solid #733DB1; border-radius: 20px; box-shadow: 8px 8px 0px 0px rgb(174 151 199 / 0.6);">
            <img src="https://picsum.photos/200" alt="" style="width: 150px; height: 150px; object-fit: cover; border-radius: 15px;">
            <div>
              <span class="text-limit-1" style="font-size: 18px; font-weight: bold;">我是範例我是範例我是範例我是範例我是範例我是範例我是範例我是範例我是範例我是範例我是範例我是範例</span>
              <p class="text-limit-3 pt-1 mb-0">
                喚醒知識探索欲的STUDY HOLIC知識狂熱系列，以「學習」為主題，激發對未知世界的好奇心！喚醒知識探索欲的STUDY HOLIC知識狂熱系列，以「學習」為主題，激發對未知世界的好奇心！喚醒知識探索欲的STUDY HOLIC知識狂熱系列，以「學習」為主題，激發對未知世界的好奇心！
              </p>
              <div class="d-flex justify-content-end align-items-center mt-2 gap-1">
                <span class="fs-4 fw-bold" style="color: #FF5449">獨家價格</span>
                <div class="p-1 d-flex justify-content-center align-items-end rounded-pill" style="background-color: #FF5449; width: 120px;">
                  <span class="me-2" style="font-size: 16px; color: #FFDAD6; text-decoration: line-through;">$300</span>
                  <div class="d-flex align-items-end">
                    <span style="font-size: 16px; color: #FFFFFF; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FFFFFF; font-weight: bolder; line-height: 1;">270</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 精選文章 -->
      <div class="row displayItem">
        <h3 class="fs-3 title-style">
          <span class="deco_block me-3"></span>天文知識庫
        </h3>
      </div>
    </div>



  </main>
</template>



<style>
body {
    background-color: #FFFFFF;
  }
  .custom-carousel {
    margin-top: 100px;
    height: 650px;
    width: 1300px;
    border-radius: 20px;
  }

  .custom-carousel .carousel-inner {
    margin-top: 100px;
    height: 650px;
    width: 1300px;
    border-radius: 20px;
  }

  .displayItem {
    margin-top: 50px;
    margin-bottom: 30px;
  }

  .deco_block {
    border-left: 6px solid #733DB1;
    border-right: 6px solid #733DB1;
  }

  .title-style {
    font-weight: 900;
    margin-bottom: 20px;
  }

  .text-limit-1{
    display: -webkit-box;
    -webkit-line-clamp: 1;   /* 顯示 1 行 */
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .text-limit-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;   /* 顯示 2 行 */
    -webkit-box-orient: vertical;
    overflow: hidden;
    min-height: calc(1.5em * 2); /* 固定高度為 2 行（依字體行高調整） */
    line-height: 1.5em;
  }

  .text-limit-3 {
    display: -webkit-box;
    -webkit-line-clamp: 3;   /* 顯示 3 行 */
    -webkit-box-orient: vertical;
    overflow: hidden;
    min-height: calc(1.5em * 3); /* 固定高度為 3 行（依字體行高調整） */
    line-height: 1.5em;
  }

  .carousel-box {
    background-color: rgba(174, 151, 199, 0.5);
    padding: 20px 0px 20px 0px;
    border-radius: 20px;

  }

  .hotsale .carousel-control-prev-icon,
  .hotsale .carousel-control-next-icon {
    background-image: none; /* 先移除原本 Bootstrap 的圖示 */
    width: 18px;
    height: 18px;
  }

  /* 自訂左箭頭 */
  .hotsale .carousel-control-prev-icon {
    background-image: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' fill='%23AE97C7' viewBox='0 0 16 16'><path d='M11 1L3 8l8 7'/></svg>");
    background-size: contain;
    background-repeat: no-repeat;
    transform: scale(1.5);
  }

  /* 自訂右箭頭 */
  .hotsale .carousel-control-next-icon {
    background-image: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' fill='%23AE97C7' viewBox='0 0 16 16'><path d='M5 1l8 7-8 7'/></svg>");
    background-size: contain;
    background-repeat: no-repeat;
    transform: scale(1.5);
  }

  .medal {
    height: 40px;
    width: 40px;
    background-color: rgb(248, 213, 56);
    box-shadow: 1px 1px 2px #000000;
  }

  .medal-number{
    font-weight: bold;
    font-size: 24px;
    color: #FFFFFF;
    text-shadow: 1px 1px 2px #000000;
  }

  .theme-tab .nav-link {
    color: #733DB1;
    font-size: 18px;
    padding: 3px 15px;
    border-radius: 20px;
  }

  .theme-tab .nav-link.active {
    color: #FFFFFF;
    background-color: #733DB1;
  }
</style>
