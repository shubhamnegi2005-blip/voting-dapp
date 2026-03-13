module.exports = {

  networks: {
    development: {
      host: "127.0.0.1",   // Ganache
      port: 7545,          // Ganache port
      network_id: "5777",  // EXACT Ganache network id
    }
  },

  compilers: {
    solc: {
      version: "0.8.0",
    }
  }

};