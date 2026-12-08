(function () {
  'use strict';

  window.loadUmreTours = function () {
    const dataElement = document.getElementById('umreTourData');
    if (!dataElement) {
      return Promise.reject(new Error('HTML içine gömülü tur verisi bulunamadı.'));
    }

    try {
      return Promise.resolve(JSON.parse(dataElement.textContent));
    } catch (error) {
      return Promise.reject(new Error(`HTML içindeki tur verisi okunamadı: ${error.message}`));
    }
  };
})();
