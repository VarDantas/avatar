let cache = null;

export function loadData() {
  if (cache) {
    return Promise.resolve(cache);
  }

  return fetch('data/items.json')
    .then(function (response) {
      if (!response.ok) {
        throw new Error('Не удалось загрузить data/items.json');
      }
      return response.json();
    })
    .then(function (data) {
      cache = data;
      return data;
    });
}