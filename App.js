import React, { useState } from "react";
import { View, Text, TextInput, Button, FlatList, StyleSheet, Alert, ScrollView } from "react-native"; 

export default function App() {
  // --- (Estados... sem mudanças) ---
  const [produto, setProduto] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [preco, setPreco] = useState("");
  const [vendas, setVendas] = useState([]);
  const [estoque, setEstoque] = useState([]);
  const [novoProduto, setNovoProduto] = useState("");
  const [novaQuantidade, setNovaQuantidade] = useState("");
  const [novoPrecoCusto, setNovoPrecoCusto] = useState("");


  // --- (Funções... registrarVenda, removerDoEstoque, registrarEstoque... sem mudanças) ---
  const registrarVenda = () => {
    console.log("Tentando registrar venda...");
    
    if (estoque.length === 0) {
      console.error("ERRO Venda: Não há nenhum item no estoque.");
      Alert.alert("Erro", "Não é possível registrar vendas. O estoque está vazio!");
      return;
    }

    if (!produto || !quantidade || !preco) {
      console.error("ERRO Venda: Preencha todos os campos!");
      Alert.alert("Erro", "Preencha todos os campos!");
      return;
    }

    const quantidadeVendida = Number(quantidade);
    const precoVenda = Number(preco);

    if (isNaN(quantidadeVendida) || quantidadeVendida <= 0) {
        console.error("ERRO Venda: Quantidade inválida.");
        Alert.alert("Erro", "Quantidade inválida.");
        return;
    }
    if (isNaN(precoVenda) || precoVenda <= 0) {
        console.error("ERRO Venda: Preço de venda inválido.");
        Alert.alert("Erro", "Preço de venda inválido.");
        return;
    }
    
    const produtoEmEstoque = estoque.find(
      (item) => item.produto.toLowerCase() === produto.toLowerCase()
    );

    if (!produtoEmEstoque) {
      console.error(`ERRO Venda: Produto "${produto}" não encontrado.`);
      Alert.alert("Erro", `Produto "${produto}" não encontrado no estoque!`);
      return;
    }

    if (produtoEmEstoque.quantidade < quantidadeVendida) {
      console.error(`ERRO Venda: Estoque insuficiente de "${produto}". Restam: ${produtoEmEstoque.quantidade}`);
      Alert.alert(
        "Erro de Estoque",
        `Estoque insuficiente! Restam apenas ${produtoEmEstoque.quantidade} unidades de "${produto}".`
      );
      return;
    }
    
    console.log("OK Venda: Verificações passadas. Atualizando estoque.");
    const novoEstoque = estoque.map((item) => {
      if (item.id === produtoEmEstoque.id) {
        return { ...item, quantidade: item.quantidade - quantidadeVendida };
      }
      return item;
    });
    setEstoque(novoEstoque); 

    console.log("OK Venda: Registrando nova venda...");
    const novaVenda = {
      id: Date.now().toString(),
      produto: produtoEmEstoque.produto,
      quantidade: quantidadeVendida,
      preco: precoVenda,
      data: new Date().toLocaleString(),
    };

    setVendas([...vendas, novaVenda]);
    
    console.log("OK Venda: Venda registrada! Limpando campos.");
    setProduto("");
    setQuantidade("");
    setPreco("");
  };

  const removerDoEstoque = (id, nomeProduto) => {
    console.log(`Removendo: ${nomeProduto} (ID: ${id})`); 
    const novoEstoque = estoque.filter(item => item.id !== id);
    setEstoque(novoEstoque);
  };

  const registrarEstoque = () => {
    console.log("Tentando registrar no estoque...");
    
    if (!novoProduto || !novaQuantidade || !novoPrecoCusto) {
      console.error("ERRO Estoque: Preencha nome, quantidade e preço de custo.");
      Alert.alert("Erro", "Preencha o nome, a quantidade e o preço de custo.");
      return;
    }
    
    const quantidadeAdicionada = Number(novaQuantidade);
    const precoCusto = Number(novoPrecoCusto);

    if (isNaN(quantidadeAdicionada) || quantidadeAdicionada <= 0) {
      console.error("ERRO Estoque: Quantidade inválida.");
      Alert.alert("Erro", "Quantidade inválida. Insira um número maior que zero.");
      return;
    }
    if (isNaN(precoCusto) || precoCusto <= 0) {
      console.error("ERRO Estoque: Preço de Custo inválido.");
      Alert.alert("Erro", "Preço de Custo inválido. Insira um número maior que zero.");
      return;
    }

    const produtoExistente = estoque.find(
      (item) => item.produto.toLowerCase() === novoProduto.toLowerCase()
    );

    if (produtoExistente) {
      console.log(`OK Estoque: Produto "${novoProduto}" já existe. Somando quantidade e atualizando preço.`);
      setEstoque(
        estoque.map((item) =>
          item.id === produtoExistente.id
            ? { 
                ...item, 
                quantidade: item.quantidade + quantidadeAdicionada,
                precoCusto: precoCusto
              }
            : item
        )
      );
    } else {
      console.log(`OK Estoque: Produto "${novoProduto}" é novo. Adicionando...`);
      const novoItem = {
        id: Date.now().toString(),
        produto: novoProduto.trim(), 
        quantidade: quantidadeAdicionada,
        precoCusto: precoCusto,
      };
      setEstoque([...estoque, novoItem]);
    }
    
    setNovoProduto("");
    setNovaQuantidade("");
    setNovoPrecoCusto("");
  };

  const valorTotalEstoque = estoque.reduce((total, item) => {
    return total + (item.quantidade * item.precoCusto);
  }, 0);


  return (
    <ScrollView style={styles.container}> 
      <Text style={styles.titulo}>Controle de Estoque e Vendas</Text>

      {/* --- CAIXA BRANCA 1: ADICIONAR AO ESTOQUE --- */}
      <View style={styles.formBox}>
        <Text style={styles.formSubtitulo}>Adicionar ao Estoque</Text>
        <TextInput
          placeholder="Nome do Produto"
          value={novoProduto}
          onChangeText={setNovoProduto}
          style={styles.formInput}
          placeholderTextColor="#888"
        />
        <TextInput
          placeholder="Quantidade a adicionar"
          value={novaQuantidade}
          onChangeText={setNovaQuantidade}
          keyboardType="numeric"
          style={styles.formInput}
          placeholderTextColor="#888"
        />
        <TextInput
          placeholder="Preço de Custo (R$)"
          value={novoPrecoCusto}
          onChangeText={setNovoPrecoCusto}
          keyboardType="numeric"
          style={styles.formInput}
          placeholderTextColor="#888"
        />
        <Button 
          title="Registrar no Estoque" 
          onPress={registrarEstoque}
          color="#28a745"
        />
      </View>
      
      <View style={styles.divider} /> 

      {/* --- CAIXA BRANCA 2: REGISTRAR VENDA --- */}
      <View style={styles.formBox}>
        <Text style={styles.formSubtitulo}>Registrar Venda</Text>
        <TextInput
          placeholder="Produto vendido"
          value={produto}
          onChangeText={setProduto}
          style={styles.formInput}
          placeholderTextColor="#888"
        />
        <TextInput
          placeholder="Quantidade vendida"
          value={quantidade}
          onChangeText={setQuantidade}
          keyboardType="numeric"
          style={styles.formInput}
          placeholderTextColor="#888"
        />
        <TextInput
          placeholder="Preço de Venda (R$)"
          value={preco}
          onChangeText={setPreco}
          keyboardType="numeric"
          style={styles.formInput}
          placeholderTextColor="#888"
        />
        <Button title="Registrar Venda" onPress={registrarVenda} />
      </View>

      <View style={styles.divider} />
      
      {/* --- SEÇÃO DE RESUMO --- */}
      <Text style={styles.subtitulo}>Resumo do Estoque</Text>
      <Text style={styles.totalEstoque}>
        Valor Total do Estoque: R$ {valorTotalEstoque.toFixed(2)}
      </Text>

      <Text style={styles.subtitulo}>Itens em Estoque:</Text>
      
      {estoque.length === 0 && (
        <View style={styles.itemEstoque}> 
          <Text style={styles.itemEstoqueTexto}>Nenhum item no estoque.</Text>
        </View>
      )}
      
      {estoque.map((item) => {
        const valorTotalItem = item.quantidade * item.precoCusto;
        const estiloItem = item.quantidade < 10 ? styles.itemEstoqueBaixo : styles.itemEstoque;
        
        return (
          <View key={item.id} style={estiloItem}>
            <View style={styles.itemEstoqueInfo}>
              <Text style={item.quantidade < 10 ? styles.itemEstoqueBaixoTexto : styles.itemEstoqueTexto}>
                {item.produto} (Estoque: {item.quantidade})
              </Text>
              <Text style={styles.itemEstoquePreco}>
                Custo Unitário: R$ {item.precoCusto.toFixed(2)}
              </Text>
              <Text style={styles.itemEstoquePreco}>
                Valor Total do Item: R$ {valorTotalItem.toFixed(2)}
              </Text>
            </View>
            <Button 
              title="Remover" 
              onPress={() => removerDoEstoque(item.id, item.produto)} 
              color="#c00" 
            />
          </View>
        );
      })}
      
      <View style={styles.divider} />

      <Text style={styles.subtitulo}>Histórico de Vendas:</Text>
      
      {vendas.length === 0 && (
        <View style={styles.item}>
          <Text style={styles.itemText}>Nenhuma venda registrada.</Text>
        </View>
      )}
      
      {vendas.map((item) => (
        <View key={item.id} style={styles.item}>
          <Text style={styles.itemText}> 
            {item.data} — {item.produto} ({item.quantidade}x) — R$ {item.preco.toFixed(2)}
          </Text>
        </View>
      ))}
      
    </ScrollView>
  );
}

// ### 🎨 ESTA É A ÚNICA SEÇÃO MODIFICADA ###
const styles = StyleSheet.create({
  // CONTAINER PRINCIPAL: FUNDO PRETO
  container: { 
    flex: 1,
    padding: 25, 
    paddingTop: 40, 
    backgroundColor: "#000", // MUDADO
    paddingBottom: 40, 
  }, 
  // TÍTULO: LETRAS BRANCAS
  titulo: { 
    fontSize: 24, 
    fontWeight: "bold", 
    marginBottom: 10, 
    color: "#fff", // MUDADO
  },
  // SUBTÍTULOS (FORA DAS CAIXAS): LETRAS BRANCAS
  subtitulo: { 
    fontSize: 18, 
    marginTop: 10, 
    marginBottom: 5, 
    fontWeight: "bold", 
    color: "#fff", // MUDADO
  },
  
  // --- ESTILOS DAS CAIXAS BRANCAS (Mantidos, pois dão bom contraste) ---
  formBox: {
    backgroundColor: '#878684', 
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#eee',
  },
  formSubtitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000', // Texto preto (para a caixa branca)
    marginBottom: 15,
  },
  formInput: {
    borderWidth: 1,
    borderColor: "#ccc", 
    borderRadius: 5,
    marginBottom: 15,
    padding: 10,
    backgroundColor: '#1a1a1a', // Fundo branco (para a caixa branca)
    color: '#ffffff', // Texto preto (para a caixa branca)
  },

  input: { },

  // DIVIDER: COR MAIS ESCURA
  divider: {
    borderBottomColor: '#444', // MUDADO
    borderBottomWidth: 1,
    marginVertical: 20, 
  },
  // RESUMO DO ESTOQUE: TEMA ESCURO
  totalEstoque: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#33ff33', // MUDADO (verde claro)
    marginBottom: 10,
    padding: 10,
    backgroundColor: '#1a1a1a', // MUDADO (fundo escuro)
    borderRadius: 5,
  },
  
  // HISTÓRICO DE VENDAS: TEMA ESCURO
  item: {
    backgroundColor: "#222", // MUDADO (fundo cinza escuro)
    padding: 10, 
    borderRadius: 4, 
    marginBottom: 4, 
  },
  itemText: {
    color: '#fff', // MUDADO (texto branco)
    fontSize: 14,
  },

  // ITENS DE ESTOQUE: TEMA ESCURO
  itemEstoque: {
    backgroundColor: "#222", // MUDADO (fundo cinza escuro)
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderColor: "#444", // MUDADO (borda escura)
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
  },
  // ITENS DE ESTOQUE (BAIXO): TEMA ESCURO
  itemEstoqueBaixo: {
    backgroundColor: "#440000", // MUDADO (fundo vermelho escuro)
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderColor: "#660000", // MUDADO (borda escura)
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemEstoqueInfo: {
    flex: 1, 
  },
  // TEXTO DO ESTOQUE: TEMA ESCURO
  itemEstoqueTexto: {
    fontSize: 16,
    fontWeight: 'bold', 
    color: '#fff', // MUDADO (texto branco)
  },
  itemEstoqueBaixoTexto: {
     fontSize: 16,
     color: "#ff6666", // MUDADO (texto vermelho claro)
     fontWeight: "bold",
  },
  itemEstoquePreco: {
    fontSize: 14,
    color: '#ccc', // MUDADO (texto cinza claro)
  },
});