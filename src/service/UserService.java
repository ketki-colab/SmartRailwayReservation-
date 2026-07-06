package service;

import db.DBConnection;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.Scanner;

public class UserService {

    Scanner sc = new Scanner(System.in);

    public void registerUser() {

        try {

            System.out.print("Enter Name: ");
            String name = sc.nextLine();

            System.out.print("Enter Email: ");
            String email = sc.nextLine();

            System.out.print("Enter Password: ");
            String password = sc.nextLine();

            System.out.print("Enter Phone: ");
            String phone = sc.nextLine();

            Connection con =
                    DBConnection.getConnection();

            String query =
                    "INSERT INTO users(name,email,password,phone) VALUES(?,?,?,?)";

            PreparedStatement ps =
                    con.prepareStatement(query);

            ps.setString(1, name);
            ps.setString(2, email);
            ps.setString(3, password);
            ps.setString(4, phone);

            int rows = ps.executeUpdate();

            if(rows > 0)
            {
                System.out.println("Registration Successful!");
            }

            con.close();

        } catch(Exception e) {

            System.out.println(e.getMessage());
        }
    }

    public boolean loginUser() 
    {

        try {

            System.out.print("Enter Email: ");
            String email = sc.nextLine();

            System.out.print("Enter Password: ");
            String password = sc.nextLine();

            Connection con =
                    DBConnection.getConnection();

            String query =
                    "SELECT * FROM users WHERE email=? AND password=?";

            PreparedStatement ps =
                    con.prepareStatement(query);

            ps.setString(1,email);
            ps.setString(2,password);

            ResultSet rs =
                    ps.executeQuery();

            if(rs.next())
            {
                System.out.println("Login Successful!");

                return true;
            }

            System.out.println("Invalid Credentials");

            con.close();

        }
        catch(Exception e)
        {
            System.out.println(e.getMessage());
        }

        return false;
    }
}