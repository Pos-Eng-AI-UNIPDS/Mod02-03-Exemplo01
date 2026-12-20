export class UserService {
  #storageKey = 'estudo-recomendacao-filmes-users-v1';
  async getDefaultUsers() {
    const response = await fetch('./data/users.json');
    if (!response.ok) throw new Error('Não foi possível carregar os usuários.');
    return response.json();
  }
  async initialize(newUser) {
    const current = sessionStorage.getItem(this.#storageKey);
    if (!current) {
      const defaults = await this.getDefaultUsers();
      this.#setStorage([newUser, ...defaults]);
    }
    return this.getUsers();
  }
  async getUsers() { return this.#getStorage(); }
  async getUserById(id) { return this.#getStorage().find(user => user.id === Number(id)); }
  async updateUser(user) {
    const users = this.#getStorage();
    const index = users.findIndex(candidate => candidate.id === user.id);
    if (index < 0) throw new Error('Usuário não encontrado.');
    users[index] = { ...users[index], ...user };
    this.#setStorage(users);
    return users[index];
  }
  async addUser(user) { this.#setStorage([user, ...this.#getStorage()]); }
  #getStorage() { return JSON.parse(sessionStorage.getItem(this.#storageKey) || '[]'); }
  #setStorage(users) { sessionStorage.setItem(this.#storageKey, JSON.stringify(users)); }
}
