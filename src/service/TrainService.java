package service;

import db.DBConnection;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.Scanner;

public class TrainService {

    Scanner sc = new Scanner(System.in);

    public void addTrain() {

        try {

            System.out.print("Train Name: ");
            String name = sc.nextLine();

            System.out.print("Source: ");
            String source = sc.nextLine();

            System.out.print("Destination: ");
            String destination = sc.nextLine();

            System.out.print("Total Seats: ");
            int seats = sc.nextInt();

            Connection con =
                    DBConnection.getConnection();

            String query =
                    "INSERT INTO trains(train_name,source_station,destination_station,total_seats,available_seats) VALUES(?,?,?,?,?)";

            PreparedStatement ps =
                    con.prepareStatement(query);

            ps.setString(1,name);
            ps.setString(2,source);
            ps.setString(3,destination);
            ps.setInt(4,seats);
            ps.setInt(5,seats);

            int rows =
                    ps.executeUpdate();

            if(rows > 0)
            {
                System.out.println("Train Added Successfully");
            }

            con.close();

        }
        catch(Exception e)
        {
            System.out.println(e.getMessage());
        }
    }

    public void viewAllTrains() {

        try {

            Connection con =
                    DBConnection.getConnection();

            String query =
                    "SELECT * FROM trains";

            PreparedStatement ps =
                    con.prepareStatement(query);

            ResultSet rs =
                    ps.executeQuery();

            while(rs.next())
            {
                System.out.println(
                        rs.getInt("train_id")
                        +" | "
                        +rs.getString("train_name")
                        +" | "
                        +rs.getString("source_station")
                        +" -> "
                        +rs.getString("destination_station")
                        +" | Seats : "
                        +rs.getInt("available_seats")
                );
            }

            con.close();

        }
        catch(Exception e)
        {
            System.out.println(e.getMessage());
        }
    }

    public void searchTrain() {

        sc.nextLine();
        try {

            System.out.print("Enter Source: ");
            String source =
                    sc.nextLine();

            System.out.print("Enter Destination: ");
            String destination =
                    sc.nextLine();

            Connection con =
                    DBConnection.getConnection();

            String query =
                    "SELECT * FROM trains WHERE source_station=? AND destination_station=?";

            PreparedStatement ps =
                    con.prepareStatement(query);

            ps.setString(1,source);
            ps.setString(2,destination);

            ResultSet rs =
                    ps.executeQuery();

            while(rs.next())
            {
                System.out.println(
                        rs.getInt("train_id")
                        +" | "
                        +rs.getString("train_name")
                        +" | Available Seats : "
                        +rs.getInt("available_seats")
                );
            }

            con.close();

        }
        catch(Exception e)
        {
            System.out.println(e.getMessage());
        }
    }
}