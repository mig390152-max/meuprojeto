const form = document.getElementById("form");
const resultados = document.getElementById("resultados");

form.addEventListener("submit", function(e) {
  e.preventDefault();

  console.log("CLICOU");

buscarPrecos(document.getElementById("produto").value);
});

function mostrarResultadosReais(itens) {
  console.log("MOSTRANDO RESULTADOS");

  resultados.innerHTML = "<h3>Resultados:</h3>";

  itens.forEach(item => {
    resultados.innerHTML += `
      <div>
        <strong>${item.title}</strong>
        <p>R$ ${item.price}</p>
      </div>
    `;
  });
}


async function buscarPrecos(produto) {
  resultados.innerHTML = "<p>Buscando preços...</p>";

  try {
    const response = await fetch(
      `https://api.mercadolibre.com/sites/MLB/search?q=${encodeURIComponent(produto)}`
    );

    const data = await response.json();

    console.log("Resposta:", data);

    if (!data.results) {
      resultados.innerHTML = "<p>Nenhum resultado encontrado</p>";
      return;
    }

    const itens = data.results.slice(0, 5);

    mostrarResultadosReais(itens);

  } catch (error) {
    console.error(error);
    resultados.innerHTML = "<p>Erro ao buscar produtos</p>";
  }
}