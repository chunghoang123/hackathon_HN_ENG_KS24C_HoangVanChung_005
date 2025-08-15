class Person {
    private id: number;
    private name: string;
    private email: string;
    private phone: string;

    constructor(id: number, name: string, email: string, phone: string) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
    }

    getDetails(): void {
        console.log(`ID: ${this.id}, Name: ${this.name}, Email: ${this.email}, Phone: ${this.phone}`);
    }

    getName(): string {
        return this.name;
    }

    getId(): number {
        return this.id;
    }
}

abstract class Book {
    bookId: number;
    title: string;
    author: string;
    price: number;
    amount: number;
    type: string;
    isAvailable: boolean;

    constructor(
        bookId: number,
        title: string,
        author: string,
        price: number,
        amount: number,
        type: string
    ) {
        this.bookId = bookId;
        this.title = title;
        this.author = author;
        this.price = price;
        this.amount = amount;
        this.type = type;
        this.isAvailable = amount > 0;
    }

    borrowBook(): boolean {
        if (this.amount > 0) {
            this.amount--;
            if (this.amount === 0) this.isAvailable = false;
            return true;
        }
        return false;
    }

    returnBook(): void {
        this.amount++;
        if (this.amount > 0) this.isAvailable = true;
    }

    abstract calculateLateFee(daysLate: number): number;
}

class FictionBook extends Book {
    calculateLateFee(daysLate: number): number {
        return daysLate * 5000;
    }
}

class ScienceBook extends Book {
    calculateLateFee(daysLate: number): number {
        return daysLate * 10000;
    }
}

class HistoryBook extends Book {
    calculateLateFee(daysLate: number): number {
        return daysLate * 7000;
    }
}

class Borrowing {
    transactionId: number;
    borrower: Person;
    book: Book;
    borrowingDate: Date;
    dueDate: Date;
    totalCost: number;

    constructor(
        transactionId: number,
        borrower: Person,
        book: Book,
        borrowingDate: Date,
        dueDate: Date,
        totalCost: number
    ) {
        this.transactionId = transactionId;
        this.borrower = borrower;
        this.book = book;
        this.borrowingDate = borrowingDate;
        this.dueDate = dueDate;
        this.totalCost = totalCost;
    }

    getDetails(): void {
        console.log(`Mã mượn sách: ${this.transactionId}`);
        console.log(`Tên người mượn: ${this.borrower.getName()}`);
        console.log(`Tên sách: ${this.book.title}`);
        console.log(`Ngày mượn: ${this.borrowingDate.toLocaleDateString()}`);
        console.log(`Ngày phải trả: ${this.dueDate.toLocaleDateString()}`);
        console.log(`Tổng chi phí: ${this.totalCost} đồng`);
    }
}

class GenericRepository<T> {
    private list: T[] = [];

    add(item: T): void {
        this.list.push(item);
    }

    getAll(): T[] {
        return this.list;
    }
}

class LibraryManager {
    booksRepo = new GenericRepository<Book>();
    borrowersRepo = new GenericRepository<Person>();
    borrowingRepo = new GenericRepository<Borrowing>();
    private transactionCounter = 1;

    addBook(book: Book): void {
        this.booksRepo.add(book);
    }

    addBorrower(borrower: Person): void {
        this.borrowersRepo.add(borrower);
    }

    borrowBook(bookId: number, borrowerId: number, days: number): void {
        const book = this.booksRepo.getAll().find(b => b.bookId === bookId);
        if (!book) {
            console.log("Sách không tồn tại");
            return;
        }

        const borrower = this.borrowersRepo.getAll().find(b => b.getId() === borrowerId);
        if (!borrower) {
            console.log("Người mượn không tồn tại");
            return;
        }

        if (!book.borrowBook()) {
            console.log("Sách đã hết hàng");
            return;
        }

        const borrowingDate = new Date();
        const dueDate = new Date(borrowingDate.getTime() + days * 24 * 60 * 60 * 1000);
        const totalCost = book.price;

        const borrowing = new Borrowing(this.transactionCounter++, borrower, book, borrowingDate, dueDate, totalCost);
        this.borrowingRepo.add(borrowing);

        console.log(`Mượn sách thành công!`);
    }

    returnBook(transactionId: number, daysLate: number = 0): void {
        const borrowing = this.borrowingRepo.getAll().find(b => b.transactionId === transactionId);
        if (!borrowing) {
            console.log("Giao dịch không tồn tại");
            return;
        }

        borrowing.book.returnBook();
        if (daysLate > 0) {
            const lateFee = borrowing.book.calculateLateFee(daysLate);
            borrowing.totalCost += lateFee;
            console.log(`Phí trả trễ: ${lateFee} đồng`);
        }
        console.log("Trả sách thành công!");
    }

    listAvailableBooks(): void {
        const books = this.booksRepo.getAll().filter(b => b.isAvailable);
        console.log("Sách có thể mượn:");
        books.forEach(b => console.log(`${b.bookId} - ${b.title} (${b.amount} cuốn)`));
    }

    listBorrowingsByCustomer(customerId: number): void {
        const borrowings = this.borrowingRepo.getAll().filter(b => b.borrower.getId() === customerId);
        borrowings.forEach(b => b.getDetails());
    }

    calculateTotalRevenue(): number {
        return this.borrowingRepo.getAll().reduce((total, b) => total + b.totalCost, 0);
    }

    countBooksByType(): void {
        const count: Record<string, number> = {};
        this.booksRepo.getAll().forEach(book => {
            count[book.type] = (count[book.type] || 0) + book.amount;
        });
        console.log(count);
    }
}

const manager = new LibraryManager();
let choice: number;

do {
    choice = Number(prompt(`
===== QUẢN LÝ THƯ VIỆN =====
1. Thêm người mượn
2. Thêm sách
3. Cho mượn sách
4. Hiển thị toàn bộ người mượn
5. Trả sách
6. Hiển thị toàn bộ sách có thể mượn
7. Hiển thị toàn bộ sách của người mượn
8. Tính tổng doanh thu
9. Đếm số lượng sách theo từng thể loại
10. Thoát
Mời nhập lựa chọn:
`));

    switch (choice) {
        case 1: { 
            const id = Number(prompt("Nhập ID người mượn:"));
            const name = String(prompt("Nhập tên người mượn:"));
            const email = String(prompt("Nhập email:"));
            const phone = String(prompt("Nhập số điện thoại:"));
            const person = new Person(id, name, email, phone);
            manager.addBorrower(person);
            console.log("Đã thêm người mượn!");
            break;
        }
        case 2: { 
            const id = Number(prompt("Nhập ID sách:"));
            const title = String(prompt("Nhập tên sách:"));
            const author = String(prompt("Nhập tác giả:"));
            const price = Number(prompt("Nhập giá sách:"));
            const amount = Number(prompt("Nhập số lượng:"));
            const typeChoice = Number(prompt("Chọn loại sách: 1. Tiểu thuyết  2. Khoa học  3. Lịch sử"));
            let book: Book;

            if (typeChoice === 1) {
                book = new FictionBook(id, title, author, price, amount, "Tiểu thuyết");
            } else if (typeChoice === 2) {
                book = new ScienceBook(id, title, author, price, amount, "Khoa học");
            } else {
                book = new HistoryBook(id, title, author, price, amount, "Lịch sử");
            }

            manager.addBook(book);
            console.log("Đã thêm sách!");
            break;
        }
        case 3: { 
            const bookId = Number(prompt("Nhập ID sách:"));
            const borrowerId = Number(prompt("Nhập ID người mượn:"));
            const days = Number(prompt("Nhập số ngày mượn:"));
            manager.borrowBook(bookId, borrowerId, days);
            break;
        }
        case 4: { 
            console.log("Danh sách người mượn:");
            manager.borrowersRepo.getAll().forEach(p => p.getDetails());
            break;
        }
        case 5: { 
        }
        case 6: { 
            manager.listAvailableBooks();
            break;
        }
        case 7: { 
            const borrowerId = Number(prompt("Nhập ID người mượn:"));
            manager.listBorrowingsByCustomer(borrowerId);
            break;
        }
        case 8: { 
            console.log(`Tổng doanh thu: ${manager.calculateTotalRevenue()} đồng`);
            break;
        }
        case 9: { 
        }
        case 10:
            console.log("Thoát chương trình...");
            break;
        default:
            console.log("Lựa chọn không hợp lệ!");
    }
} while (choice !== 10);